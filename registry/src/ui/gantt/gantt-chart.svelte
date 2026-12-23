<script lang="ts" generics="T extends GanttTask = GanttTask, R extends GanttRow = GanttRow">
	import { getGanttKit } from './context';
	import Bar from './gantt-bar.svelte';
	import Toggle from './gantt-toggle.svelte';
	import { fold, RAIL, swipeNames } from './fold';
	import { ganttVariants } from './gantt-variants';
	import { rows } from './rows';
	import { titles } from './titles';
	import { zoom } from './zoom';
	import type { GanttTask } from './types';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import { tick } from 'svelte';
	import type { GanttChartProps, GanttItem, GanttRow, GanttRowItem } from '@human-kit/ui/gantt';

	type Props = Omit<GanttChartProps<T, R>, 'class'> & { class?: string };

	let {
		class: className,
		bar: barSnippet,
		label: labelSnippet,
		labelHeader: userHeader,
		element = $bindable(null),
		style = '',
		...restProps
	}: Props = $props();

	const kit = getGanttKit();
	const styles = ganttVariants();

	let chart: HTMLDivElement | null = $state(null);
	let folded = $state(false);
	$effect(() => {
		element = chart;
	});

	function setFolded(next: boolean) {
		if (!chart || next === folded || !matchMedia('(max-width: 639px)').matches) return;
		void fold(chart, next, () => {
			folded = next;
			return tick();
		});
	}

	// A tap on the rail brings the names back instead of pressing a task it cannot name.
	function unfold(event: MouseEvent) {
		const target = event.target as Element;
		if (!folded || !target.closest('[data-gantt-label]')) return;
		if (target.closest('[data-gantt-toggle]')) return;
		event.stopPropagation();
		setFolded(false);
	}

	const initials = (title: string) =>
		title
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word[0])
			.join('')
			.toUpperCase();
</script>

<!-- `display: contents`: only there to hear a press before the chart does. -->
<div class="contents" onclickcapture={unfold}>
	<GanttPrimitive.Chart
		bind:element={chart}
		class={styles.chart({ class: className })}
		data-folded={folded ? '' : undefined}
		style="{folded ? `--gantt-label-width:${RAIL}rem;` : ''}{style}"
		{...restProps}
		{@attach rows}
		{@attach titles}
		{@attach zoom((direction) => kit?.zoom(direction))}
		{@attach swipeNames(setFolded)}
	>
		{#snippet labelHeader()}
			<span class="flex w-full items-end justify-between gap-1">
				<span class="truncate group-data-folded/chart:sr-only">
					{#if userHeader}{@render userHeader()}{:else}Task{/if}
				</span>
				<button
					type="button"
					class="text-ink-muted focus-visible:shadow-focus -mb-1 hidden size-7 shrink-0 cursor-pointer place-items-center rounded-[var(--control-radius-sm,0.375rem)] outline-hidden group-data-folded/chart:-ms-0.5 max-sm:grid"
					aria-label={folded ? 'Show names' : 'Hide names'}
					aria-expanded={!folded}
					onclick={() => setFolded(!folded)}
				>
					{#if folded}
						<ChevronsRight class="size-4 rtl:-scale-x-100" aria-hidden="true" />
					{:else}
						<ChevronsLeft class="size-4 rtl:-scale-x-100" aria-hidden="true" />
					{/if}
				</button>
			</span>
		{/snippet}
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
					class="flex h-(--gantt-row-height,2.5rem) items-center ps-[calc(var(--gantt-level)*var(--gantt-indent,1rem))] group-data-folded/chart:ps-0"
				>
					{#if kit?.grouped}
						<Toggle
							{row}
							class={row.expandable
								? 'group-data-folded/chart:mx-auto'
								: 'group-data-folded/chart:hidden'}
						/>
					{/if}
					<span
						class={['truncate group-data-folded/chart:sr-only', row.expandable && 'font-medium']}
						>{row.title}</span
					>
					{#if !row.expandable}
						<span
							class="bg-ink/6 text-ink-muted mx-auto hidden size-7 place-items-center rounded-full text-[0.6875rem] font-medium group-data-folded/chart:grid"
							aria-hidden="true"
						>
							{initials(row.title)}
						</span>
					{/if}
				</span>
			{/if}
		{/snippet}
	</GanttPrimitive.Chart>
</div>
