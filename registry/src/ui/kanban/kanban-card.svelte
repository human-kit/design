<script lang="ts">
	import { Kanban as KanbanPrimitive } from '@human-kit/ui/kanban';
	import type { ComponentProps } from 'svelte';
	import { kanbanVariants } from './kanban-variants';

	let {
		id,
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof KanbanPrimitive.Card> = $props();

	const styles = kanbanVariants();
</script>

<!--
	A card. Without a `Kanban.CardHandle` the whole card starts a drag, and a finger waits a moment
	on it first, so a swipe still scrolls the column. Its key is on the element, so the root slides
	it to its new place after a move and copies it under the pointer.
-->
<KanbanPrimitive.Card
	{id}
	bind:element
	class={styles.card({ class: className })}
	data-drag-key="card:{String(id)}"
	{children}
	{...restProps}
/>
