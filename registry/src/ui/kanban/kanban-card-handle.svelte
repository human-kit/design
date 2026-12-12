<script lang="ts">
	import { Kanban as KanbanPrimitive } from '@human-kit/ui/kanban';
	import GripVertical from '@lucide/svelte/icons/grip-vertical';
	import type { ComponentProps } from 'svelte';
	import { kanbanVariants } from './kanban-variants';

	let {
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof KanbanPrimitive.CardHandle> = $props();

	const styles = kanbanVariants();
</script>

<!--
	The grip of a card that has clicks of its own, a link or a checkbox: only the grip starts a
	drag then, at once on a touch screen. The sortable list's grip, the same look.
-->
<KanbanPrimitive.CardHandle bind:element class={styles.handle({ class: className })} {...restProps}>
	{#if children}{@render children()}{:else}<GripVertical aria-hidden="true" />{/if}
</KanbanPrimitive.CardHandle>
