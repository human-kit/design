<script lang="ts">
	import { Sortable as SortablePrimitive } from '@human-kit/ui/sortable';
	import GripVertical from '@lucide/svelte/icons/grip-vertical';
	import type { ComponentProps } from 'svelte';
	import { sortableVariants } from './sortable-variants';

	let {
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof SortablePrimitive.Handle> = $props();

	const styles = sortableVariants();
</script>

<!--
	The grip: with one, only it starts a drag, and the rest of the row keeps its clicks and its
	text. Its name is "Move" and the row's label, from the primitive.
-->
<SortablePrimitive.Handle bind:element class={styles.handle({ class: className })} {...restProps}>
	{#if children}{@render children()}{:else}<GripVertical aria-hidden="true" />{/if}
</SortablePrimitive.Handle>
