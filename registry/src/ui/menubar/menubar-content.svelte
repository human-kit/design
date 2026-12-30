<script lang="ts">
	import { getMenubarKit } from './context';
	import MenuContent from '@registry/ui/menu/menu-content.svelte';
	import { morphFrom } from './motion';
	import { menuPanel } from '@registry/ui/menu/menu-panel';
	import { getMenuForm, setMenuForm } from '@registry/ui/menu/menu-sheet-context';
	import { presentationLatch, type Presentation } from '@registry/lib/presentation';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import { getMenuContext } from '@human-kit/ui/menu';
	import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof MenubarPrimitive.Content> & {
		/**
		 * How the menu shows. `auto`, on a phone, is an action sheet from the bottom of the screen,
		 * with its submenus drilled into in place; elsewhere a panel under its name. `popover` and
		 * `sheet` force one. A submenu takes the form of the menu it opens from.
		 */
		presentation?: Presentation;
		/** The words of the sheet's Cancel. */
		cancelLabel?: string;
		/** The words of a submenu's way back, in a sheet. */
		backLabel?: string;
	};

	let {
		class: className,
		offset,
		presentation = 'auto',
		cancelLabel,
		backLabel,
		...restProps
	}: Props = $props();

	const menu = getMenuContext();
	const bar = getMenubarKit();

	const parentForm = getMenuForm();
	const latch = presentationLatch('popover');
	const form = $derived(parentForm ? parentForm.form : latch(menu?.isOpen ?? false, presentation));
	setMenuForm({
		get form() {
			return form;
		},
		// Passed on: the pages of a phone's sheet are one set, made by the root menu's.
		get pages() {
			return parentForm?.pages;
		}
	});

	// A menu of the bar keeps its gap from the bar's edge, past the padding of the outline one;
	// from the trigger it would sit on that edge. A submenu hangs from its row.
	const gap = $derived.by(() => {
		if (!menu?.isOpen || menu.parent || !bar?.element) return 4;
		return 4 + (parseFloat(getComputedStyle(bar.element).paddingTop) || 0);
	});
	$effect(() => {
		if (menu?.isOpen) return trackVisualViewport();
	});
</script>

{#if form === 'sheet'}
	<!-- On a phone, the Menu's action sheet: the same pages and the same push. -->
	<MenuContent
		sheetPrimitive={MenubarPrimitive.Content}
		presentation="sheet"
		class={className}
		{cancelLabel}
		{backLabel}
		{...restProps}
	/>
{:else}
	<!--
		The panel of a menu. A move from one open menu to the next is not an arrival: the panel
		travels from the last one to its place (`morphFrom`), its rows pushing the old ones out.
	-->
	<MenubarPrimitive.Content
		offset={offset ?? gap}
		data-presentation="popover"
		class={cn(
			menuPanel,
			'data-switching:transition-none! data-switching:starting:scale-100! data-switching:starting:opacity-100!',
			className
		)}
		{@attach bar && !menu?.parent ? morphFrom(bar) : undefined}
		{...restProps}
	/>
{/if}
