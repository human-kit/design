<script lang="ts">
	import { ListBox as ListboxPrimitive } from '@human-kit/ui/listbox';
	import Check from '@lucide/svelte/icons/check';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { optionCheck } from '@registry/lib/option-check';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof ListboxPrimitive.Item> = $props();
</script>

<!--
	The select's row: quiet at rest, up to ink under the pointer or the keyboard and while it is
	chosen, the check at its far end so the text starts at the row's edge. The grey follows the
	focused row only while the list holds the focus: a list left behind keeps no grey row.
-->
<ListboxPrimitive.Item
	class={cn(
		density.row,
		optionCheck.row,
		'group/item relative shrink-0 cursor-default rounded-[var(--row-radius,0.5rem)]',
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
	<span class={optionCheck.label}>{@render children?.()}</span>
	<span class={optionCheck.slot} aria-hidden="true">
		<Check class="invisible group-data-selected/item:visible" />
	</span>
</ListboxPrimitive.Item>
