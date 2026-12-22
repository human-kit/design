<script lang="ts" generics="T extends GanttTask = GanttTask, R extends GanttRow = GanttRow">
	import { getGanttKit } from './context';
	import Bar from './gantt-bar.svelte';
	import Toggle from './gantt-toggle.svelte';
	import { ganttVariants } from './gantt-variants';
	import type { GanttTask } from './types';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { GanttChartProps, GanttItem, GanttRow, GanttRowItem } from '@human-kit/ui/gantt';

	type Props = Omit<GanttChartProps<T, R>, 'class'> & { class?: string };

	let {
		class: className,
		bar: barSnippet,
		label: labelSnippet,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const kit = getGanttKit();
	const styles = ganttVariants();
</script>

<GanttPrimitive.Chart bind:element class={styles.chart({ class: className })} {...restProps}>
	{#snippet bar(item)}
		{#if barSnippet}
			{@render barSnippet(item as GanttItem<T>)}
		{:else}
			<Bar {item} />
		{/if}
	{/snippet}
	{#snippet label(row)}
		{#if labelSnippet}
			{@render labelSnippet(row as GanttRowItem<T, R>)}
		{:else}
			<span
				class="flex h-(--gantt-row-height,2.5rem) items-center ps-[calc(var(--gantt-level)*var(--gantt-indent,1rem))]"
			>
				{#if kit?.grouped}<Toggle {row} />{/if}
				<span class={['truncate', row.expandable && 'font-medium']}>{row.title}</span>
			</span>
		{/if}
	{/snippet}
</GanttPrimitive.Chart>
