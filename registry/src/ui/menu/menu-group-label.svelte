<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	let { class: className, ...restProps }: ComponentProps<typeof MenuPrimitive.GroupLabel> =
		$props();
</script>

<!-- The name of the rows under it, starting where their text does: at the row's edge, as no
     check sits before the text. -->
<MenuPrimitive.GroupLabel
	class={cn(
		density.text.caption,
		density.rowPx,
		'text-ink-subtle pt-1 pb-0.5 font-medium',
		className
	)}
	{...restProps}
/>
