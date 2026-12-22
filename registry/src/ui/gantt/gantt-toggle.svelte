<script lang="ts">
	import { getGanttClasses } from './context';
	import { ganttClasses } from './gantt-variants';
	import { cn } from '@registry/lib/utils';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof GanttPrimitive.Toggle>, 'class'> & { class?: string };

	let { row, class: className, children, ...restProps }: Props = $props();

	const read = getGanttClasses();
</script>

<GanttPrimitive.Toggle
	{row}
	class={cn(ganttClasses.toggle, read()?.toggle, className)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<ChevronRight aria-hidden="true" class={row.expanded ? 'rotate-90' : 'rtl:-scale-x-100'} />
	{/if}
</GanttPrimitive.Toggle>
