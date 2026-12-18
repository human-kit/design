<script lang="ts">
	import { Menu as MenuPrimitive, getMenuContext } from '@human-kit/ui/menu';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import type { ComponentProps } from 'svelte';
	import { floatingPanel } from '@registry/lib/floating';
	import { useLabels } from '@registry/lib/labels';
	import { presentationLatch, sheetFrame, type Presentation } from '@registry/lib/presentation';
	import { sheetActionVariants, sheetBarVariants } from '@registry/lib/sheet-bar';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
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

	// A submenu's sheet covers the one it opens from: that one steps aside, as a page pushed on a
	// phone's navigation does, and comes back when the submenu goes back. When the whole menu
	// closes, a choice made in the submenu, both slide down together.
	$effect(() => {
		if (!sheet || !isSubmenu || !menu?.isOpen) return;
		const parent = menu.parent?.contentRef;
		if (!parent) return;
		parent.setAttribute('data-covered', '');
		return () => {
			if (menu.parent?.isOpen) parent.removeAttribute('data-covered');
		};
	});
	// Which way a submenu's sheet leaves: back to the side it came from, or down with the menu.
	const leavesDown = $derived(isSubmenu && !menu?.parent?.isOpen);

	// The title of a submenu's sheet: the row that opened it, read as it opens.
	let title = $state('');
	$effect(() => {
		if (sheet && isSubmenu && menu?.isOpen) {
			title = menu.triggerRef?.textContent?.trim() ?? '';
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

{#if sheet && !isSubmenu}
	<!--
		The curtain of the sheet. A press goes through it to the page, where the menu's own outside
		press closes the menu and eats the click; a long press let go on the context trigger that
		opened it lands on that trigger and keeps the menu open.
	-->
	<MenuPrimitive.Overlay
		class={cn('pointer-events-none', sheetFrame.curtain, sheetFrame.curtainMotion)}
	/>
{/if}

<!--
	As a popover, the panel of a select: the same surface, shadow and entrance. It grows from the
	edge that faces the trigger, read from the side it opened on (the primitive gives the side
	only). The durations are set as `animation-duration`: a `duration-*` utility also sets the
	transition's, and the panel then slid each time its position was corrected. Past 320px a long
	row is cut with an ellipsis rather than stretching the panel: the cap is kept against the
	positioning's inline size by `floatingPanel`. `flush` drops the padding for content with its
	own inset, such as an Autocomplete.

	As a sheet, the same panel pinned to the bottom (`sheetFrame.floating`), so it keeps every
	part of a menu: `role="menu"` and its rows, the arrows, the typeahead, Escape, the focus back
	on the trigger. It holds two cards, as a phone's action sheet: the rows, as tall as a field,
	and under them a Cancel of their own. A submenu's sheet slides in from the side over the one
	it opens from, with a bar that leads back.
-->
<MenuPrimitive.Content
	{offset}
	data-presentation={form}
	aria-label={sheet && isSubmenu && title ? title : undefined}
	class={sheet
		? cn(
				'z-50 flex flex-col gap-2 outline-hidden',
				sheetFrame.floating,
				sheetFrame.motion,
				isSubmenu &&
					!leavesDown &&
					'data-entering:[--tw-enter-translate-x:calc(100%+0.75rem)] data-entering:[--tw-enter-translate-y:0px] data-exiting:[--tw-exit-translate-x:calc(100%+0.75rem)] data-exiting:[--tw-exit-translate-y:0px] motion-reduce:data-entering:[--tw-enter-translate-x:0px] motion-reduce:data-exiting:[--tw-exit-translate-x:0px]',
				// Covered by a submenu: it steps a third of the way aside and fades, out of reach.
				'transition-[translate,opacity] duration-260 ease-(--ease-drawer) data-covered:pointer-events-none data-covered:-translate-x-1/3 data-covered:opacity-0 motion-reduce:data-covered:translate-x-0',
				className
			)
		: cn(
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
	{#if sheet}
		<div
			role="none"
			class={cn(
				sheetFrame.surface,
				'min-h-0 shrink',
				// The rows are as tall as a field, as in the select's sheet; no shortcut, which a
				// phone has no keys for.
				'[--row-height:var(--control-height,1.625rem)] [&_[data-menu-shortcut]]:hidden'
			)}
		>
			{#if isSubmenu}
				<div role="none" class={bar.root({ class: 'border-line border-b pt-1.5 pb-1.5' })}>
					<div role="none" class={bar.start()}>
						<MenuPrimitive.Item
							closeOnSelect={false}
							textValue={backLabel ?? labels.back}
							onAction={() => menu?.close('submenu-back')}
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
					<div aria-hidden="true" class={bar.title({ class: 'font-medium' })}>
						{title}
					</div>
					<div role="none" class={bar.end()}></div>
				</div>
			{/if}
			<div
				role="none"
				class={cn(
					'flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain',
					!flush && 'p-[var(--panel-pad,0.25rem)]'
				)}
				onpointerentercapture={holdHover}
			>
				{@render children?.()}
			</div>
		</div>
		{#if !isSubmenu}
			<!-- The way out, apart from the actions, as a phone's action sheet has it. -->
			<div role="none" class={cn(sheetFrame.surface, 'shrink-0 p-[var(--panel-pad,0.25rem)]')}>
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
		{/if}
	{:else}
		{@render children?.()}
	{/if}
</MenuPrimitive.Content>
