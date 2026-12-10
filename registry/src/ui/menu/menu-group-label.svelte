<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { menuInset, menuLabelInset } from './menu-item-variants';

	let { class: className, ...restProps }: ComponentProps<typeof MenuPrimitive.GroupLabel> =
		$props();
</script>

<!-- The name of the rows under it, starting where their text does: past the check column of a
     checkable group, or of the checkable row right after it. -->
<MenuPrimitive.GroupLabel
	class={cn(
		density.text.caption,
		density.rowPx,
		'text-ink-subtle pt-1 pb-0.5 font-medium',
		menuInset,
		menuLabelInset,
		className
	)}
	{...restProps}
/>
