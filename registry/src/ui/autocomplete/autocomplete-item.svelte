<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import Check from '@lucide/svelte/icons/check';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { optionCheck } from '@registry/lib/option-check';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AutocompletePrimitive.Item> = $props();
</script>

<!--
	The select's row: quiet at rest, up to ink under the pointer or the arrows and while it is
	chosen, the check at its far end so the text starts at the row's edge. The highlight is
	the grey alone: the focus stays in the search row, which already carries the ring.
-->
<AutocompletePrimitive.Item
	class={cn(
		density.row,
		optionCheck.row,
		'relative shrink-0 cursor-default rounded-[var(--row-radius,0.5rem)]',
		density.text.row,
		'text-ink-muted transition-ink outline-hidden select-none',
		// The highlight shows only while one types or points: the list keeps a highlighted row
		// even when nobody is using it, and a grey row then reads as chosen.
		'hovered:bg-hover hovered:text-ink in-focus-within:data-focused:bg-hover in-focus-within:data-focused:text-ink',
		'data-selected:text-ink',
		'data-disabled:pointer-events-none data-disabled:opacity-45',
		'[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0',
		className
	)}
	{...restProps}
>
	<span class={optionCheck.label}>{@render children?.()}</span>
	<span class={optionCheck.slot}>
		<AutocompletePrimitive.ItemIndicator class="flex data-[state=unchecked]:hidden">
			<Check />
		</AutocompletePrimitive.ItemIndicator>
	</span>
</AutocompletePrimitive.Item>
