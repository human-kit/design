<script lang="ts">
	import { Sortable as SortablePrimitive } from '@human-kit/ui/sortable';
	import type { ComponentProps } from 'svelte';
	import { useListOrientation } from './sortable-context';
	import { sortableVariants } from './sortable-variants';

	let {
		id,
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof SortablePrimitive.Item> = $props();

	const orientation = useListOrientation();
	const styles = $derived(sortableVariants({ orientation: orientation() }));
</script>

<!--
	A row of the list. Its key is on the element, so the root slides it to its new place after a
	move and copies it under the pointer during a drag.
-->
<SortablePrimitive.Item
	{id}
	bind:element
	class={styles.item({ class: className })}
	data-drag-key={String(id)}
	{children}
	{...restProps}
/>
