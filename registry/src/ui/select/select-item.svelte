<script lang="ts">
	import { Select as SelectPrimitive } from '@human-kit/ui/select';
	import Check from '@lucide/svelte/icons/check';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { optionCheck } from '@registry/lib/option-check';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof SelectPrimitive.Item> = $props();
</script>

<!--
	A row is quiet at rest, like a ghost button, and comes up to ink under the pointer or the
	keyboard and while it is chosen. The check ends the row in a slot of its own, so the text
	starts at the row's edge whether the row is chosen or not. Its corner is the panel's less the
	panel's padding, so the lit row nests in it.
-->
<SelectPrimitive.Item
	class={cn(
		density.row,
		optionCheck.row,
		'relative shrink-0 cursor-default rounded-[var(--row-radius,0.5rem)]',
		density.text.row,
		'text-ink-muted transition-ink outline-hidden select-none',
		'data-focused:bg-hover data-focused:text-ink data-selected:text-ink',
		// The list moves the focus between rows with the arrow keys, thus the shade above is
		// also the keyboard's. The ring says it when the keyboard put it there.
		'data-focus-visible:shadow-focus',
		'data-disabled:pointer-events-none data-disabled:opacity-45',
		'[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0',
		className
	)}
	{...restProps}
>
	<span class={optionCheck.label}>{@render children?.()}</span>
	<span class={optionCheck.slot}>
		<SelectPrimitive.ItemIndicator class="flex">
			<Check />
		</SelectPrimitive.ItemIndicator>
	</span>
</SelectPrimitive.Item>
