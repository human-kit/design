<script lang="ts">
	import { Kanban as KanbanPrimitive } from '@human-kit/ui/kanban';
	import type { ComponentProps } from 'svelte';
	import { kanbanVariants } from './kanban-variants';

	let {
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof KanbanPrimitive.Board> = $props();

	const styles = kanbanVariants();
</script>

<!-- The row of columns. A drag near its edge scrolls it. -->
<KanbanPrimitive.Board bind:element class={styles.board({ class: className })} {...restProps}>
	{@render children?.()}
</KanbanPrimitive.Board>
