<script lang="ts">
	import { Menu as MenuPrimitive, getMenuContext } from '@human-kit/ui/menu';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { onDestroy, type ComponentProps } from 'svelte';
	import { density } from '@registry/lib/density';
	import { floatingPanel } from '@registry/lib/floating';
	import { useLabels } from '@registry/lib/labels';
	import {
		isPhone,
		presentationLatch,
		sheetFrame,
		type Presentation
	} from '@registry/lib/presentation';
	import { sheetActionVariants, sheetBarVariants } from '@registry/lib/sheet-bar';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { overlayMotion } from '@registry/lib/overlay-motion';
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
	// The card comes at its own height, anchored at the bottom, while what it covers fades out
	// under it. The sheet's height is never animated, which would lay out the page on every frame:
	// it is set once, to the taller of the two, as the card starts to move, and once more when the
	// card has arrived. Both steps change only transparent room above the cards.
	// No teardown reads the menu's state: Svelte leaves a derived read while its component is
	// destroyed cut off from then on, and the menu would never open again.
	let covered: HTMLElement | null = null;
	$effect(() => {
		if (!sheet || !isSubmenu || !menu?.parent?.isOpen) return;
		const parent = menu.parent.contentRef;
		const sheetPanel = rootContent();
		const own = menu.contentRef;
		// Opened again, the ref is still the card of the last time, off the page, for a moment.
		if (!parent || !sheetPanel || !own || !parent.contains(own)) return;
		if (menu.isOpen) {
			covered = parent;
			parent.setAttribute('data-covered', '');
			markUnder(parent, own, true);
			sizeSheet(sheetPanel, own, naturalHeight(own));
		} else if (covered) {
			covered = null;
			parent.removeAttribute('data-covered');
			markUnder(parent, own, false);
			const height = parent === sheetPanel ? null : naturalHeight(parent);
			// Once the rows are back they get their own transitions again, the press's.
			sizeSheet(sheetPanel, own, height, () => {
				if (!parent.hasAttribute('data-covered')) unmark(parent);
			});
		}
	});
	// A submenu taken off the page while it covers leaves nothing covered behind.
	onDestroy(() => {
		if (!covered) return;
		covered.removeAttribute('data-covered');
		unmark(covered);
	});

	function unmark(box: Element) {
		for (const node of box.querySelectorAll('[data-under]')) node.removeAttribute('data-under');
	}

	/**
	 * Marks everything the panel draws but the way down to `card`, which stays: the submenu is
	 * inside the rows it covers, thus fading a box that holds it would fade it too.
	 */
	function markUnder(box: Element, card: Element, under: boolean) {
		for (const node of box.children) {
			if (node === card) continue;
			if (node.contains(card)) {
				node.removeAttribute('data-under');
				markUnder(node, card, under);
			} else node.setAttribute('data-under', String(under));
		}
	}

	// A sheet opens at its own height, whatever a submenu left on it as the menu closed.
	$effect(() => {
		const panel = menu?.contentRef;
		if (!sheet || isSubmenu || !menu?.isOpen || !panel) return;
		panel.style.height = '';
		delete panel.dataset.restHeight;
		panel.removeAttribute('data-covered');
		unmark(panel);
	});

	/** The panel of the whole sheet: the root menu's. */
	function rootContent() {
		let node = menu;
		while (node?.parent) node = node.parent;
		return node?.contentRef ?? null;
	}

	/** The height a submenu's card needs: its bar and all of its rows. */
	function naturalHeight(panel: HTMLElement) {
		const body = panel.querySelector<HTMLElement>(':scope > [data-menu-card] > [data-menu-body]');
		const top = body?.querySelector<HTMLElement>(':scope > [data-menu-bar]');
		const list = body?.querySelector<HTMLElement>(':scope > [data-menu-rows]');
		return (top?.offsetHeight ?? 0) + (list?.scrollHeight ?? 0);
	}

	/**
	 * Gives the sheet room for both cards while `moving` slides, then the height of the one that
	 * stays; `null` is the menu's own height, given back to the layout. A later call takes over
	 * from an earlier one still waiting.
	 */
	const sizing = new WeakMap<HTMLElement, symbol>();
	function sizeSheet(
		panel: HTMLElement,
		moving: HTMLElement,
		target: number | null,
		arrived?: () => void
	) {
		const current = panel.getBoundingClientRect().height;
		if (!panel.style.height) panel.dataset.restHeight = String(current);
		const to = target ?? Number(panel.dataset.restHeight ?? current);
		panel.style.height = `${Math.max(current, to)}px`;
		const turn = Symbol();
		sizing.set(panel, turn);
		// After the next style pass, when the entrance or the exit is running.
		requestAnimationFrame(async () => {
			await Promise.allSettled(moving.getAnimations?.().map((motion) => motion.finished) ?? []);
			if (sizing.get(panel) !== turn) return;
			if (target === null) {
				panel.style.height = '';
				delete panel.dataset.restHeight;
			} else panel.style.height = `${to}px`;
			arrived?.();
		});
	}

	// The keyboard of a phone waits for the card to arrive: brought up during the push, it resizes
	// the page and lifts the sheet while the card is still moving.
	let held: HTMLElement | null = null;
	function holdKeyboard(event: FocusEvent) {
		const panel = event.currentTarget as HTMLElement;
		const field = event.target as HTMLElement;
		if (held || !panel.hasAttribute('data-entering') || !isPhone()) return;
		if (!field.matches('input, textarea, [contenteditable="true"]')) return;
		held = field;
		panel.focus({ preventScroll: true });
		requestAnimationFrame(async () => {
			await Promise.allSettled(panel.getAnimations?.().map((motion) => motion.finished) ?? []);
			// Not if the focus went elsewhere meanwhile, or the submenu is on its way out.
			if (menu?.isOpen && document.activeElement === panel) field.focus({ preventScroll: true });
			held = null;
		});
	}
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
			// The inks of glass for the rows, which are not inside the surface.
			!isSubmenu && 'glass-behind',
			// The surface is a layer of its own, behind what the card holds, in one grid cell with
			// it: it can fade under a submenu, whose card is inside these rows, and its glass does
			// not make the card the frame of that submenu.
			'z-[1] grid min-h-0 shrink grid-rows-[minmax(0,1fr)] rounded-[var(--panel-radius,0.75rem)] [&>*]:[grid-area:1/1]',
			'text-body text-ink outline-hidden',
			// A submenu's card is as tall as the sheet once it has arrived, and its own height while
			// it moves.
			isSubmenu && 'h-full group-data-entering/menu:h-auto group-data-exiting/menu:h-auto',
			'[--row-height:var(--control-height,1.625rem)] [&_[data-menu-shortcut]]:hidden',
			// No pointer rests on a row of a sheet, thus no row waits quiet for one: each is in full
			// ink, its icon a step lighter, as a lit row. A danger row keeps its own.
			'[&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])]:text-ink [&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])_svg]:text-ink-muted'
		)}
	>
		<!-- A submenu's card covers the other, thus it stays solid. -->
		<div
			role="none"
			aria-hidden="true"
			data-menu-surface
			class={cn(
				'bg-overlay -z-10 rounded-[inherit] shadow-xl [corner-shape:inherit]',
				!isSubmenu && 'glass'
			)}
		></div>
		<div role="none" data-menu-body class="flex min-h-0 flex-col">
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
					'flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-[inherit]',
					!flush && 'p-[var(--panel-pad,0.25rem)]'
				)}
				onpointerentercapture={holdHover}
			>
				{@render children?.()}
			</div>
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
			bare
		>
			<MenuPrimitive.Content
				positioning={false}
				data-presentation="sheet"
				class={cn(
					// The cards stay at the bottom while a submenu has the sheet taller than they are.
					'relative flex min-h-0 flex-col justify-end gap-2 outline-hidden',
					sheetFrame.stay,
					// Covered by a submenu, whose card slides over the rows: what it covers fades away
					// under it, and takes no pointer, which would light a row and take the focus from
					// the submenu.
					'data-covered:[&>*]:pointer-events-none',
					'data-covered:[&>[data-menu-card]>[data-menu-body]>[data-menu-rows]]:overflow-hidden',
					'[&_[data-under=true]]:opacity-0 [&_[data-under]]:transition-opacity [&_[data-under]]:duration-260',
					className
				)}
				{...restProps}
			>
				{@render card()}
				<!-- The way out, apart from the actions, as a phone's action sheet has it. -->
				<div
					role="none"
					data-menu-cancel-card
					class={cn(sheetFrame.surface, 'glass shrink-0 p-[var(--panel-pad,0.25rem)]')}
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
		onfocusin={holdKeyboard}
		class={cn(
			// Over the whole sheet, which comes to the submenu's height: the card resizes with it.
			// The pointer is back on, under a covered menu that has it off.
			'group/menu pointer-events-auto absolute inset-0 z-10 flex flex-col justify-end outline-hidden',
			leavesDown
				? sheetFrame.stay
				: [
						// Transitions, not keyframes: a submenu left while still coming in turns round
						// from where it is. Only `translate`, which the browser can move off the main
						// thread; `animate-in` also animates a `filter`, which keeps it on it.
						'transition-[translate,opacity] duration-[360ms] ease-(--ease-drawer) data-exiting:duration-[260ms]',
						// The start is a `translate` written out: WebKit drops a starting style that reads the
						// variables behind `translate-x-*`, and the card would just appear.
						'data-exiting:translate-x-[calc(100%+0.75rem)] data-entering:starting:[translate:calc(100%+0.75rem)]',
						'motion-reduce:data-entering:starting:[translate:none] motion-reduce:data-entering:starting:opacity-0',
						'motion-reduce:data-exiting:translate-x-0 motion-reduce:data-exiting:opacity-0'
					],
			className,
			// As wide as the sheet it covers: a width given for the popover would leave a narrow card.
			'w-auto! max-w-none!'
		)}
		{...restProps}
	>
		{@render card()}
	</MenuPrimitive.Content>
{:else}
	<!--
		The panel of a select: the same surface, shadow and entrance. It grows from the edge that
		faces the trigger, read from the side it opened on (the primitive gives the side only). Its
		way in and out is the kit's overlay motion: only opacity and scale move. Past 320px a long
		row is cut with an ellipsis rather than stretching the panel: the cap is kept against the
		positioning's inline size by `floatingPanel`. `flush` drops the padding for content with its
		own inset, such as an Autocomplete.
	-->
	<MenuPrimitive.Content
		{offset}
		data-presentation="popover"
		class={cn(
			'bg-overlay glass text-body text-ink z-50 flex min-w-48 flex-col gap-0.5 overflow-hidden rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg outline-hidden [--panel-max-width:20rem]',
			overlayMotion.menu,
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
