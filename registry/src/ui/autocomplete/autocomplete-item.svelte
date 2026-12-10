<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import Check from '@lucide/svelte/icons/check';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AutocompletePrimitive.Item> = $props();
</script>

<!--
	The select's row: quiet at rest, up to ink under the pointer or the arrows and while it is
	chosen, the check in a column of its own so the text starts at one place. The highlight is
	the grey alone: the focus stays in the search row, which already carries the ring.
-->
<AutocompletePrimitive.Item
	class={cn(
		density.row,
		'relative grid shrink-0 cursor-default grid-cols-[var(--icon-size-sm,0.875rem)_minmax(0,1fr)] items-center gap-[calc(var(--row-gap,0.5rem)-2px)] rounded-[var(--row-radius,0.5rem)] pr-[var(--row-px,0.375rem)] pl-[calc(var(--row-px,0.375rem)-2px)]',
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
	<span class="text-ink-muted col-start-1 flex items-center">
		<AutocompletePrimitive.ItemIndicator class="flex data-[state=unchecked]:hidden">
			<Check />
		</AutocompletePrimitive.ItemIndicator>
	</span>
	<span class="col-start-2 truncate">{@render children?.()}</span>
</AutocompletePrimitive.Item>
