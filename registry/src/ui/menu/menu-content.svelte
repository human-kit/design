<script lang="ts">
	import { Menu as MenuPrimitive, getMenuContext } from '@human-kit/ui/menu';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { onDestroy, untrack, type ComponentProps } from 'svelte';
	import { density } from '@registry/lib/density';
	import { floatingPanel } from '@registry/lib/floating';
	import { useLabels } from '@registry/lib/labels';
	import { presentationLatch, sheetFrame, type Presentation } from '@registry/lib/presentation';
	import { sheetActionVariants, sheetBarVariants } from '@registry/lib/sheet-bar';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import * as Drawer from '@registry/ui/drawer';
	import { menuItemVariants } from './menu-item-variants';
	import { getMenuForm, setMenuForm } from './menu-sheet-context';

	type Props = ComponentProps<typeof MenuPrimitive.Content> & {
		/**
		 * No padding on the panel, for content that brings its own, such as an Autocomplete: its
		 * search row and its list are inset already, and the panel's 4px would double the edge.
		 */
		flush?: boolean;
		/**
		 * How the menu shows. `auto`, on a phone, is an action sheet from the bottom of the screen,
		 * with a Cancel of its own and its submenus drilled into in place; elsewhere a popover
		 * against the trigger. `popover` and `sheet` force one. A submenu takes the form of the menu
		 * it opens from and ignores its own.
		 */
		presentation?: Presentation;
		/** The words of the sheet's Cancel. */
		cancelLabel?: string;
		/** The words of a submenu's way back, in a sheet. */
		backLabel?: string;
	};

	let {
		class: className,
		offset = 4,
		flush = false,
		presentation = 'auto',
		cancelLabel,
		backLabel,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const menu = getMenuContext();
	const isSubmenu = !!menu?.parent;

	// While open, a search in the menu keeps it clear of a phone's keyboard (`floatingPanel`, or the
	// sheet's own fit).
	$effect(() => {
		if (menu?.isOpen) return trackVisualViewport();
	});

	// Popover or sheet, decided as the menu opens and kept while it closes. A submenu follows the
	// menu it opens from.
	const parentForm = getMenuForm();
	const latch = presentationLatch('popover');
	const form = $derived(parentForm ? parentForm.form : latch(menu?.isOpen ?? false, presentation));
	setMenuForm({
		get form() {
			return form;
		}
	});
	const sheet = $derived(form === 'sheet');

	// A submenu's card covers the sheet it opens from, as a page pushed on a phone's navigation
	// does, and slides back off when the submenu goes back. When the whole menu closes, a choice
	// made in the submenu, both slide down together with the sheet.
	// The sheet takes the height of the card in view: it fits the submenu as it opens, and grows
	// back to the menu when the submenu goes back. When the whole menu closes, it leaves as it is.
	// No teardown reads the menu's state: Svelte leaves a derived read while its component is
	// destroyed cut off from then on, and the menu would never open again.
	let covered: HTMLElement | null = null;
	$effect(() => {
		if (!sheet || !isSubmenu || !menu?.parent?.isOpen) return;
		const parent = menu.parent.contentRef;
		const sheetPanel = rootContent();
		if (!parent || !sheetPanel) return;
		if (menu.isOpen) {
			const own = menu.contentRef;
			if (!own) return;
			covered = parent;
			parent.setAttribute('data-covered', '');
			sizeSheet(sheetPanel, naturalHeight(own));
		} else if (covered) {
			covered = null;
			parent.removeAttribute('data-covered');
			sizeSheet(sheetPanel, parent === sheetPanel ? null : naturalHeight(parent));
		}
	});
	// A submenu taken off the page while it covers leaves nothing covered behind.
	onDestroy(() => covered?.removeAttribute('data-covered'));

	// A sheet opens at its own height, whatever a submenu left on it as the menu closed.
	$effect(() => {
		const panel = menu?.contentRef;
		if (!sheet || isSubmenu || !menu?.isOpen || !panel) return;
		panel.style.height = '';
		delete panel.dataset.restHeight;
		panel.removeAttribute('data-covered');
	});

	/** The panel of the whole sheet: the root menu's. */
	function rootContent() {
		let node = menu;
		while (node?.parent) node = node.parent;
		return node?.contentRef ?? null;
	}

	/** The height a submenu's card needs: its bar and all of its rows. */
	function naturalHeight(panel: HTMLElement) {
		const card = panel.querySelector<HTMLElement>(':scope > [data-menu-card]');
		const top = card?.querySelector<HTMLElement>(':scope > [data-menu-bar]');
		const list = card?.querySelector<HTMLElement>(':scope > [data-menu-rows]');
		return (top?.offsetHeight ?? 0) + (list?.scrollHeight ?? 0);
	}

	/**
	 * Moves the sheet's height to `target`, from wherever it is now, so a submenu opened or left
	 * mid-way turns without a jump; `null` is the menu's own height, given back to the layout
	 * once there.
	 */
	function sizeSheet(panel: HTMLElement, target: number | null) {
		const current = panel.getBoundingClientRect().height;
		if (!panel.style.height) panel.dataset.restHeight = String(current);
		const to = target ?? Number(panel.dataset.restHeight ?? current);
		panel.style.height = `${current}px`;
		void panel.offsetHeight;
		panel.style.height = `${to}px`;
		if (target !== null) return;
		const release = (event?: TransitionEvent) => {
			if (event && (event.target !== panel || event.propertyName !== 'height')) return;
			panel.removeEventListener('transitionend', release);
			// Still on its way back, not sent elsewhere meanwhile.
			if (panel.style.height === `${to}px`) {
				panel.style.height = '';
				delete panel.dataset.restHeight;
			}
		};
		panel.addEventListener('transitionend', release);
		if (Math.abs(current - to) < 0.5) release();
	}
	// A submenu left while its card is still sliding in slides back from where it is: the exit
	// animation starts at the element's own transform, so it takes the frame on screen before the
	// entrance is gone, ahead of the DOM update.
	$effect.pre(() => {
		if (!sheet || !isSubmenu || !menu) return;
		const open = menu.isOpen;
		const card = untrack(() => menu.contentRef);
		if (!card) return;
		if (open) card.style.transform = '';
		else card.style.transform = getComputedStyle(card).transform;
	});

	// A row lights with the focus, which goes back to the row that opened a submenu. After a press
	// on Back there is no key to carry on from, and a lit row reads as still pressed: the focus
	// stays in the menu, on no row. A key press on Back keeps the row.
	function unlightAfterPress(event: MouseEvent) {
		if (event.detail === 0) return;
		const parent = menu?.parent;
		// Queued after the primitive's own frame, the one that returns the focus.
		requestAnimationFrame(() => {
			if (parent?.isOpen) parent.keyboardNav.focusContainer();
		});
	}

	// Which way a submenu's sheet leaves: back to the side it came from, or down with the menu.
	const leavesDown = $derived(isSubmenu && !menu?.parent?.isOpen);

	// The name of the sheet, the title of a submenu's: the trigger or the row that opened it, read
	// as it opens. A trigger of an icon alone is named by its `aria-label`.
	let title = $state('');
	$effect(() => {
		if (sheet && menu?.isOpen) {
			const trigger = menu.triggerRef;
			title = trigger?.getAttribute('aria-label')?.trim() || trigger?.textContent?.trim() || '';
		}
	});

	// In a sheet a submenu opens on a press, never on a mouse resting on its row: the row it
	// rests on would slide the sheet away under the pointer.
	function holdHover(event: PointerEvent) {
		if (event.pointerType !== 'mouse') return;
		const target = event.target as HTMLElement | null;
		if (target?.closest?.('[data-submenu-trigger]')) event.stopPropagation();
	}

	const rows = menuItemVariants();
	const bar = sheetBarVariants();
</script>

{#snippet card()}
	<!--
		The rows, in a card of the sheet's frame, as tall as a field as in the select's sheet; no
		shortcut, which a phone has no keys for. A submenu's card has a bar that leads back.
	-->
	<div
		role="none"
		data-menu-card
		class={cn(
			sheetFrame.surface,
			'min-h-0 shrink',
			isSubmenu && 'h-full',
			'[--row-height:var(--control-height,1.625rem)] [&_[data-menu-shortcut]]:hidden',
			// No pointer rests on a row of a sheet, thus no row waits quiet for one: each is in full
			// ink, its icon a step lighter, as a lit row. A danger row keeps its own.
			'[&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])]:text-ink [&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])_svg]:text-ink-muted'
		)}
	>
		{#if isSubmenu}
			<div
				role="none"
				data-menu-bar
				class={bar.root({ class: 'border-line shrink-0 border-b pt-1.5 pb-1.5' })}
			>
				<div role="none" class={bar.start()}>
					<MenuPrimitive.Item
						closeOnSelect={false}
						textValue={backLabel ?? labels.back}
						data-menu-back
						onAction={() => menu?.close('submenu-back')}
						onclick={unlightAfterPress}
						class={sheetActionVariants({
							tone: 'cancel',
							class:
								'data-highlighted:bg-hover data-highlighted:text-ink gap-0.5 pl-0.5 [&_svg]:size-[var(--icon-size,1rem)]'
						})}
					>
						<ChevronLeft aria-hidden="true" />
						{backLabel ?? labels.back}
					</MenuPrimitive.Item>
				</div>
				<!-- As the title of every sheet, the drawer's. -->
				<div
					aria-hidden="true"
					class={bar.title({ class: cn(density.text.title, density.weight.title) })}
				>
					{title}
				</div>
				<div role="none" class={bar.end()}></div>
			</div>
		{/if}
		<div
			role="none"
			data-menu-rows
			class={cn(
				'flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain',
				!flush && 'p-[var(--panel-pad,0.25rem)]'
			)}
			onpointerentercapture={holdHover}
		>
			{@render children?.()}
		</div>
	</div>
{/snippet}

{#if sheet && !isSubmenu && menu}
	<!--
		The action sheet: the kit's drawer, opened and closed with the menu, and the menu in it in
		place (`positioning={false}`), so it keeps every part of a menu: `role="menu"` and its rows,
		the arrows, the typeahead, Escape, the focus back on the trigger. The drawer holds the focus,
		the curtain and the drag. It is drawn as two cards, as a phone's action sheet: the rows, and
		under them a Cancel of their own. A press on the curtain, a swipe down and Escape close the
		menu.
	-->
	<DrawerPrimitive.Root
		side="bottom"
		open={menu.isOpen}
		controlledOpen
		triggerRef={menu.triggerRef}
		onOpenChange={(open) => {
			if (!open) menu.close('imperative-action');
		}}
	>
		<Drawer.Content
			side="bottom"
			size="sm"
			showCloseButton={false}
			grabBar={false}
			aria-label={title || undefined}
			class="overflow-visible rounded-none bg-transparent shadow-none"
		>
			<MenuPrimitive.Content
				positioning={false}
				data-presentation="sheet"
				class={cn(
					'relative flex min-h-0 flex-col gap-2 outline-hidden',
					// The height motion of the kit, the accordion's: a submenu resizes the sheet.
					'transition-[height] duration-150 ease-out motion-reduce:transition-none',
					sheetFrame.stay,
					// Covered by a submenu, whose card slides over the rows: the Cancel, which the
					// submenu does not have, fades away under it, and the rows under the submenu take
					// no pointer, which would light one and take the focus from the submenu.
					'data-covered:[&>*]:pointer-events-none',
					'data-covered:[&>[data-menu-card]>[data-menu-rows]]:overflow-hidden',
					'[&>[data-menu-cancel-card]]:transition-opacity [&>[data-menu-cancel-card]]:duration-260 data-covered:[&>[data-menu-cancel-card]]:opacity-0',
					className
				)}
				{...restProps}
			>
				{@render card()}
				<!-- The way out, apart from the actions, as a phone's action sheet has it. -->
				<div
					role="none"
					data-menu-cancel-card
					class={cn(sheetFrame.surface, 'shrink-0 p-[var(--panel-pad,0.25rem)]')}
				>
					<MenuPrimitive.Item
						textValue={cancelLabel ?? labels.cancel}
						class={rows.row({
							class:
								'text-ink data-highlighted:text-ink h-[var(--control-height,1.625rem)] justify-center font-semibold'
						})}
						data-menu-cancel
					>
						{cancelLabel ?? labels.cancel}
					</MenuPrimitive.Item>
				</div>
			</MenuPrimitive.Content>
		</Drawer.Content>
	</DrawerPrimitive.Root>
{:else if sheet}
	<!--
		A submenu of the sheet: in place too, a card over the whole sheet that slides in from the
		side and back, or down with the sheet when a choice closes the menu.
	-->
	<MenuPrimitive.Content
		positioning={false}
		data-presentation="sheet"
		aria-label={title || undefined}
		class={cn(
			// Over the whole sheet, which comes to the submenu's height: the card resizes with it.
			// The pointer is back on, under a covered menu that has it off.
			'pointer-events-auto absolute inset-0 z-10 flex flex-col outline-hidden',
			'ease-(--ease-drawer)',
			leavesDown
				? sheetFrame.stay
				: [
						'data-entering:animate-in data-entering:animation-duration-[360ms] data-entering:[--tw-enter-translate-x:calc(100%+0.75rem)]',
						'data-exiting:animate-out data-exiting:animation-duration-[260ms] data-exiting:[--tw-exit-translate-x:calc(100%+0.75rem)]',
						'motion-reduce:data-entering:fade-in-0 motion-reduce:data-entering:[--tw-enter-translate-x:0px]',
						'motion-reduce:data-exiting:fade-out-0 motion-reduce:data-exiting:[--tw-exit-translate-x:0px]'
					],
			className
		)}
		{...restProps}
	>
		{@render card()}
	</MenuPrimitive.Content>
{:else}
	<!--
		The panel of a select: the same surface, shadow and entrance. It grows from the edge that
		faces the trigger, read from the side it opened on (the primitive gives the side only). The
		durations are set as `animation-duration`: a `duration-*` utility also sets the
		transition's, and the panel then slid each time its position was corrected. Past 320px a
		long row is cut with an ellipsis rather than stretching the panel: the cap is kept against
		the positioning's inline size by `floatingPanel`. `flush` drops the padding for content with
		its own inset, such as an Autocomplete.
	-->
	<MenuPrimitive.Content
		{offset}
		data-presentation="popover"
		class={cn(
			'bg-overlay text-body text-ink z-50 flex min-w-48 flex-col gap-0.5 overflow-hidden rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg outline-hidden [--panel-max-width:20rem]',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[120ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
			'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
			floatingPanel,
			flush && 'p-0',
			className
		)}
		{...restProps}
	>
		{@render children?.()}
	</MenuPrimitive.Content>
{/if}
