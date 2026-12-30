<script lang="ts">
	import { getSchedulerShell } from './context';
	import { formatDay, parseDay, today } from './dates';
	import DayList from './scheduler-day-list.svelte';
	import Pager from './scheduler-pager.svelte';
	import { schedulerVariants } from './scheduler-variants';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import { badgeDotClass } from '@registry/ui/badge/badge-variants';
	import type { ComponentProps } from 'svelte';
	import type { SchedulerEvent } from './types';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.MonthGrid>, 'class'> & {
		class?: string;
	};

	let { class: className, dayLabel, element = $bindable(null), ...restProps }: Props = $props();

	const shell = getSchedulerShell();
	const styles = schedulerVariants();
	const grid = $derived(
		styles.monthGrid({ class: ['[touch-action:pan-y_pinch-zoom]!', className] })
	);

	// The tones of each day's events, for the dots a phone shows instead of bars.
	const dots = $derived.by(() => {
		const found: Record<string, SchedulerEvent[]> = {};
		const local = new Intl.DateTimeFormat('en-CA', {
			timeZone: shell().timeZone,
			dateStyle: 'short'
		});
		const events = (shell().page.events ?? []) as SchedulerEvent[];
		for (const event of [...events].sort((a, b) => a.start.localeCompare(b.start))) {
			const full = event.start.length === 10;
			const from = Date.parse(event.start);
			const first = full ? event.start : local.format(from);
			const last = full ? event.end : local.format(Math.max(from, Date.parse(event.end) - 1));
			for (let day = parseDay(first); day <= parseDay(last); day++) {
				(found[formatDay(day)] ??= []).push(event);
			}
		}
		return found;
	});
	const listed = $derived(shell().date?.toString() ?? today(shell().timeZone));
</script>

{#snippet label(day: { date: string; label: string; today: boolean })}
	{#if dayLabel}{@render dayLabel(day)}{:else}{day.label}{/if}
	<span
		class="pointer-events-none absolute inset-x-0 top-full mt-0.5 flex justify-center gap-0.5 group-data-outside-month/day:opacity-40 sm:hidden"
		aria-hidden="true"
		data-scheduler-dots
	>
		{#each (dots[day.date] ?? []).slice(0, 3) as event (event.id)}
			<span class="size-1.25 rounded-full {badgeDotClass(event.tone ?? 'blue')}"></span>
		{/each}
	</span>
{/snippet}

<Pager shown={shell().view === 'month'}>
	<SchedulerPrimitive.MonthGrid bind:element class={grid} dayLabel={label} {...restProps} />
	{#snippet neighbour()}
		<SchedulerPrimitive.MonthGrid
			class="{grid} [&_[data-scheduler-weekdays]]:invisible"
			dayLabel={label}
			{...restProps}
			id={undefined}
		/>
	{/snippet}
	{#snippet bottom()}
		{#if shell().view === 'month' && shell().narrow !== false}
			<DayList date={listed} />
		{/if}
	{/snippet}
</Pager>
