<script lang="ts" generics="T">
	import { Sortable as SortablePrimitive, getSortableRootContext } from '@human-kit/ui/sortable';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { setListOrientation } from './sortable-context';
	import { sortableVariants, type SortableVariant } from './sortable-variants';

	type Props = ComponentProps<typeof SortablePrimitive.List<T>> & {
		variant?: SortableVariant;
		/** What the list says while it holds no item. */
		emptyText?: string;
	};

	let {
		id,
		items = $bindable(),
		variant = 'outline',
		orientation = 'vertical',
		emptyText,
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: Props = $props();

	setListOrientation(() => orientation);

	const labels = useLabels();
	const styles = $derived(sortableVariants({ variant }));

	// The list takes the hover grey only for an item from another list: a list does not light up
	// under its own rows as they are put in order.
	const root = getSortableRootContext();
	const receiving = $derived.by(() => {
		const drag = root?.drag;
		return !!drag && drag.target?.listId === id && drag.from.listId !== id;
	});
</script>

<SortablePrimitive.List
	{id}
	bind:items
	bind:element
	{orientation}
	class={styles.list({ class: className })}
	data-receiving={receiving || undefined}
	{...restProps}
>
	{@render children?.()}
	<span class={styles.empty()}>{emptyText ?? labels.nothingHere}</span>
</SortablePrimitive.List>
