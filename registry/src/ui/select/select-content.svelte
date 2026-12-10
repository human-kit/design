<script lang="ts" generics="T extends object = object">
	import { Select as SelectPrimitive } from '@human-kit/ui/select';
	import type { ComponentProps, Snippet } from 'svelte';
	import { cn } from '@registry/lib/utils';

	type ListProps = ComponentProps<typeof SelectPrimitive.List<T>>;

	type Props = Omit<ComponentProps<typeof SelectPrimitive.Popover>, 'children'> & {
		/** The CSS class names of the list inside the popover. */
		listClass?: string;
		/**
		 * The options, for a list made from an array: `children` then draws one of them. Give the
		 * same array to the root, so the trigger knows the text of a value that is not rendered.
		 */
		items?: Iterable<T>;
		/**
		 * Draws only the rows near the viewport, for a list of thousands. It needs `items`, and every
		 * row one height: `rowHeight`, 24px for `Select.Item`.
		 */
		virtualizer?: ListProps['virtualizer'];
		/** Reads the key of an item, when it is not its `id` or its `value`. */
		getItemKey?: ListProps['getItemKey'];
		/** Reads the text of an item for the typeahead, when it is not its `textValue`, `label` or `name`. */
		getItemText?: ListProps['getItemText'];
		/** The options, or with `items`, a snippet that draws one. */
		children?: Snippet | Snippet<[T]>;
	};

	let {
		class: className,
		listClass,
		offset = 4,
		items,
		virtualizer,
		getItemKey,
		getItemText,
		children,
		...restProps
	}: Props = $props();
</script>

<!--
	The panel grows from the edge that faces the field, read from the side it opened on: from the
	centre, a tall panel's near edge slid toward the field while it faded in. The durations are
	set as `animation-duration`: a `duration-*` utility also sets the transition's, and the panel
	then slid each time its position was corrected.
-->
<SelectPrimitive.Popover
	class={cn(
		'bg-overlay text-body text-ink w-(--trigger-width) min-w-32 overflow-hidden rounded-[var(--panel-radius,0.75rem)] shadow-lg',
		'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
		'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom',
		className
	)}
	{offset}
	{...restProps}
>
	<SelectPrimitive.List
		class={cn(
			'flex max-h-60 flex-col gap-0.5 overflow-y-auto p-[var(--panel-pad,0.25rem)] outline-hidden',
			listClass
		)}
		{items}
		{virtualizer}
		{getItemKey}
		{getItemText}
		{children}
	/>
</SelectPrimitive.Popover>
