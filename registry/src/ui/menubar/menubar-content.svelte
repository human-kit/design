<script lang="ts">
	import { getMenubarKit } from './context';
	import { menuPanel } from '@registry/ui/menu/menu-panel';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import { getMenuContext } from '@human-kit/ui/menu';
	import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof MenubarPrimitive.Content>;

	let { class: className, offset, ...restProps }: Props = $props();

	const menu = getMenuContext();
	const bar = getMenubarKit();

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

<!--
	The panel of a menu. A move from one open menu to the next is not an arrival: the panels swap
	where they are, without their entrance and exit.
-->
<MenubarPrimitive.Content
	offset={offset ?? gap}
	class={cn(menuPanel, 'data-switching:animate-none!', className)}
	{...restProps}
/>
