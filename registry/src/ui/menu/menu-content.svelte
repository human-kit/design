<script lang="ts">
	import { Menu as MenuPrimitive, getMenuContext } from '@human-kit/ui/menu';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { onDestroy, untrack, type ComponentProps } from 'svelte';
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
	import { createPages } from './menu-pages';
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

	// A choice closes its menu and the one above, no further (@human-kit/ui 1.22): from two levels
	// down, each menu in between passes it on to the next, until the root closes.
	let opened = false;
	$effect(() => {
		if (!isSubmenu || !menu) return;
		if (menu.isOpen) opened = true;
		else if (opened) {
			opened = false;
			const above = menu.parent;
			if (menu.closeReason === 'item-select' && above?.isOpen) {
				untrack(() => above.close('item-select'));
			}
		}
	});

	// Popover or sheet, decided as the menu opens and kept while it closes. A submenu follows the
	// menu it opens from.
	const parentForm = getMenuForm();
	const latch = presentationLatch('popover');
	const form = $derived(parentForm ? parentForm.form : latch(menu?.isOpen ?? false, presentation));
	setMenuForm({
		get form() {
			return form;
		},
		get pages() {
			return pages;
		}
	});
	const sheet = $derived(form === 'sheet');

	// A submenu is a page of the sheet, pushed and popped by one controller for them all
	// (`menu-pages.ts`), which the root menu makes.
	const pages = parentForm?.pages ?? createPages();

	// A sheet opens at rest, whatever a submenu left on it as the menu closed.
	$effect(() => {
		const panel = menu?.contentRef;
		if (sheet && !isSubmenu && menu?.isOpen && panel) untrack(() => pages.reset(panel));
	});

	// No teardown reads the menu's state: Svelte leaves a derived read while its component is
	// destroyed cut off from then on, and the menu would never open again.
	let pushed: { node: HTMLElement; parent: HTMLElement } | null = null;
	$effect(() => {
		if (!sheet || !isSubmenu || !menu?.parent?.isOpen) return;
		const parent = menu.parent.contentRef;
		const own = menu.contentRef;
		// Opened again, the ref is still the menu of the last time, off the page, for a moment.
		if (!parent || !own?.isConnected) return;
		if (menu.isOpen) {
			pushed = { node: own, parent };
			parent.setAttribute('data-covered', '');
			untrack(() => pages.show(own));
		} else if (pushed) {
			pushed = null;
			parent.removeAttribute('data-covered');
			untrack(() => pages.hide(own));
		}
	});
	// A submenu taken off the page while it is in front gives the sheet back.
	onDestroy(() => {
		if (!pushed) return;
		pushed.parent.removeAttribute('data-covered');
		pages.hide(pushed.node);
	});

	/**
	 * Takes a submenu out of the rows it opens from, next to the other pages of the sheet: the
	 * rows move and are cut as it comes in, and would take it with them.
	 */
	function intoSheet(node: HTMLElement) {
		node
			.closest('[data-drawer-content]')
			?.querySelector(':scope > [role="menu"] > [data-menu-card] [data-menu-mover]')
			?.appendChild(node);
		return { destroy: () => node.remove() };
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

	// A row of a sheet lights as the finger lands, not as it lifts, and goes out as it leaves or
	// the list takes the gesture to scroll.
	function light(event: PointerEvent) {
		const row = (event.target as Element).closest('[role^="menuitem"]');
		if (!row || event.button !== 0) return;
		row.setAttribute('data-lit', '');
		const out = () => {
			row.removeAttribute('data-lit');
			window.removeEventListener('pointerup', out);
			window.removeEventListener('pointercancel', out);
		};
		window.addEventListener('pointerup', out);
		window.addEventListener('pointercancel', out);
	}

	const rows = menuItemVariants();
	const bar = sheetBarVariants();
	// No pointer rests on a row of a sheet, thus no row waits quiet for one: each is in full ink,
	// its icon a step lighter, as a lit row. A danger row keeps its own. The row of an open
	// submenu stays lit while its page is in front, as a pushed row does on a phone.
	const rowLooks = cn(
		'[--row-height:var(--control-height,1.625rem)] [&_[data-menu-shortcut]]:hidden',
		'[&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])]:text-ink [&_[role^=menuitem]:not([data-intent=danger],[data-menu-back])_svg]:text-ink-muted',
		'[&_[data-submenu-trigger][aria-expanded=true]]:bg-hover [&_[role^=menuitem][data-lit]]:bg-hover'
	);
</script>

<!-- The bar of a submenu and the rows: what moves as one as a page slides. -->
{#snippet body()}
	<div
		role="none"
		data-menu-body
		class="flex min-h-0 flex-col will-change-[translate]"
		onpointerdown={light}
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
						<ChevronLeft aria-hidden="true" class="rtl:-scale-x-100" />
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
				'flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-[var(--panel-radius,0.75rem)]',
				!flush && 'p-[var(--panel-pad,0.25rem)]'
			)}
			onpointerentercapture={holdHover}
		>
			{@render children?.()}
		</div>
	</div>
{/snippet}

<!--
	Half of the sheet's shadow, and of the edge of its glass: a box far taller than the sheet, cut at
	a line across it (`--split`, from the bottom). The upper one rides on the sheet's top edge, the
	lower one never moves, so no corner is ever stretched.
-->
{#snippet shadow(lid: boolean)}
	<div
		role="none"
		aria-hidden="true"
		data-menu-half
		class={cn(
			'pointer-events-none absolute inset-0 z-10 rounded-[var(--panel-radius,0.75rem)]',
			lid
				? '[clip-path:inset(-100vh_-100vw_var(--split,50%)_-100vw)]'
				: '[clip-path:inset(calc(100%-var(--split,50%))_-100vw_-100vh_-100vw)]'
		)}
	>
		<div
			role="none"
			data-menu-lid={lid ? '' : undefined}
			class={cn(
				'absolute inset-x-0 rounded-[inherit] shadow-xl',
				// The whole edge of the look, as a pane draws it: the surface draws none.
				'[@container_style(--glass:1)]:[--tw-inset-ring-shadow:var(--glass-edge,inset_0_0_0_1px_var(--glass-rim))]',
				lid ? 'top-0 -bottom-[100vh] will-change-[translate]' : '-top-[100vh] bottom-0'
			)}
		></div>
	</div>
{/snippet}

<!--
	The sheet's card, of the sheet's frame, its rows as tall as a field as in the select's sheet;
	no shortcut, which a phone has no keys for. One surface for every page: `window` cuts at the
	bottom edge, and `mover` hangs from the top one and carries the surface and the pages.
-->
{#snippet card()}
	<!-- A page cuts its rows only for the insides that need it (preview); `fade`, the default, does not. -->
	<div
		role="none"
		data-menu-card
		class={cn(
			// The inks of glass for the rows, which are not inside the surface.
			'glass-behind relative z-[1] flex min-h-0 shrink flex-col [--far:100vh]',
			'text-body text-ink rounded-[var(--panel-radius,0.75rem)] outline-hidden',
			rowLooks
		)}
	>
		<div
			role="none"
			class="pointer-events-none -mt-(--far) flex min-h-0 grow flex-col overflow-clip rounded-b-[var(--panel-radius,0.75rem)] pt-(--far)"
		>
			<div
				role="none"
				data-menu-mover
				class="pointer-events-auto relative -mb-(--far) flex min-h-0 grow flex-col overflow-clip rounded-t-[var(--panel-radius,0.75rem)] pb-(--far) will-change-[translate]"
			>
				<div
					role="none"
					aria-hidden="true"
					data-menu-surface
					class="bg-overlay glass absolute inset-0 -z-10 rounded-t-[var(--panel-radius,0.75rem)]"
				></div>
				<div
					role="none"
					data-menu-page
					class="flex min-h-0 flex-col will-change-[translate] [html:is([data-menu-inside=cut],[data-menu-inside=soft])_&]:overflow-clip"
				>
					{@render body()}
				</div>
			</div>
		</div>
		{@render shadow(true)}
		{@render shadow(false)}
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
					'relative flex min-h-0 flex-col justify-end gap-2 outline-hidden',
					sheetFrame.stay,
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
		A submenu of the sheet: in place too, a page next to the others, which `menu-pages.ts`
		slides. The `translate` of a hundredth of a pixel only times its presence, the same as the
		page's way out.
	-->
	<div role="none" class="contents" use:intoSheet>
		<MenuPrimitive.Content
			positioning={false}
			data-presentation="sheet"
			aria-label={title || undefined}
			onfocusin={holdKeyboard}
			style="transition-duration: var(--menu-speed, 250ms)"
			class={cn(
				// The box of the sheet's card, above the Cancel.
				'pointer-events-none absolute inset-x-0 top-0 bottom-(--far) outline-hidden',
				leavesDown
					? sheetFrame.stay
					: 'transition-[translate] data-exiting:translate-x-[0.01px] motion-reduce:duration-150! data-entering:starting:translate-x-[0.01px]',
				className,
				// As wide as the sheet: a width given for the popover would leave a narrow page.
				'w-auto! max-w-none!'
			)}
			{...restProps}
		>
			<div
				role="none"
				data-menu-card
				data-menu-page
				class={cn(
					'pointer-events-auto absolute inset-x-0 top-0 flex flex-col will-change-[translate]',
					rowLooks
				)}
			>
				<!-- The shade a pushed page casts, on a solid sheet only: on glass it reads as a line. -->
				<div
					role="none"
					aria-hidden="true"
					data-menu-edge
					class="pointer-events-none absolute end-full top-0 -bottom-(--far) w-6 bg-linear-to-l from-(--fall) to-transparent opacity-0 rtl:bg-linear-to-r [@container_style(--glass:1)]:hidden"
				></div>
				<div
					role="none"
					class="flex min-h-0 flex-col [html:is([data-menu-inside=cut],[data-menu-inside=soft])_&]:overflow-clip"
				>
					{@render body()}
				</div>
			</div>
		</MenuPrimitive.Content>
	</div>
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
