<script lang="ts">
	import { getSchedulerShell } from './context';
	import ColumnHeader from './scheduler-column-header.svelte';
	import DayStrip from './scheduler-day-strip.svelte';
	import Pager from './scheduler-pager.svelte';
	import { schedulerVariants } from './scheduler-variants';
	import { cn } from '@registry/lib/utils';
	import { Scheduler as SchedulerPrimitive, type SchedulerColumn } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.TimeGrid>, 'class'> & {
		class?: string;
		/** The strip of the week over the day view. */
		dayStrip?: boolean;
	};

	let {
		class: className,
		nowLabel = true,
		columnHeader,
		dayStrip = true,
		// A little over eight, so the hour's label is not cut by the header.
		scrollTime = '07:45',
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const shell = getSchedulerShell();
	const styles = schedulerVariants();
	const shown = $derived(shell().view === 'day' || shell().view === 'week');
	const resources = $derived(!!(shell().page.resources as unknown[] | undefined)?.length);
	const strip = $derived(dayStrip && shell().view === 'day' && !resources);
	// With a column per resource the grid scrolls sideways, and the finger is its own.
	const grid = $derived(
		cn(
			styles.timeGrid(),
			!resources && '[touch-action:pan-y_pinch-zoom]!',
			strip && '[&_[data-scheduler-column-header]]:hidden',
			// Without a script the day still opens at working hours, where the browser can: aimed at
			// six, which the sticky header leaves near eight.
			'[&_[data-scheduler-slot]:nth-child(13)]:[scroll-initial-target:nearest]',
			className
		)
	);
</script>

{#snippet header(column: SchedulerColumn)}
	<ColumnHeader {column} />
{/snippet}

<Pager {shown}>
	{#snippet top()}
		{#if strip}<DayStrip />{/if}
	{/snippet}
	<SchedulerPrimitive.TimeGrid
		bind:element
		class={grid}
		{nowLabel}
		{scrollTime}
		columnHeader={columnHeader ?? header}
		{...restProps}
	/>
	{#snippet neighbour()}
		<SchedulerPrimitive.TimeGrid
			class={grid}
			{nowLabel}
			{scrollTime}
			columnHeader={columnHeader ?? header}
			{...restProps}
			id={undefined}
		/>
	{/snippet}
</Pager>
