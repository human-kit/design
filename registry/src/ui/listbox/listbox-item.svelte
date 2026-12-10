<script lang="ts">
	import { ListBox as ListboxPrimitive } from '@human-kit/ui/listbox';
	import Check from '@lucide/svelte/icons/check';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof ListboxPrimitive.Item> = $props();
</script>

<!--
	The select's row: quiet at rest, up to ink under the pointer or the keyboard and while it is
	chosen, the check in a column of its own so the text starts at one place. The grey follows the
	focused row only while the list holds the focus: a list left behind keeps no grey row.
-->
<ListboxPrimitive.Item
	class={cn(
		density.row,
		'group/item relative grid shrink-0 cursor-default grid-cols-[var(--icon-size-sm,0.875rem)_minmax(0,1fr)] items-center gap-[calc(var(--row-gap,0.5rem)-2px)] rounded-[var(--row-radius,0.5rem)] pr-[var(--row-px,0.375rem)] pl-[calc(var(--row-px,0.375rem)-2px)]',
		density.text.row,
		'text-ink-muted transition-ink outline-hidden select-none',
		'hovered:bg-hover hovered:text-ink in-data-focus-within:data-focused:bg-hover in-data-focus-within:data-focused:text-ink',
		'data-selected:text-ink data-focus-visible:shadow-focus',
		'data-disabled:pointer-events-none data-disabled:opacity-45',
		'[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0',
		className
	)}
	{...restProps}
>
	<span class="text-ink-muted col-start-1 flex items-center" aria-hidden="true">
		<Check class="invisible group-data-selected/item:visible" />
	</span>
	<span class="col-start-2 truncate">{@render children?.()}</span>
</ListboxPrimitive.Item>
