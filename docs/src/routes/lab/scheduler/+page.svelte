<!-- A fixture for the end-to-end tests, not a page of the docs: the cases that are hard to draw.
     `?view=` picks the view. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Scheduler from '@registry/ui/scheduler';
	import type { SchedulerChange, SchedulerView } from '@human-kit/ui/scheduler';
	import { events as initial } from '$lib/demos/scheduler/data';

	let events = $state.raw(initial);
	let view = $state<SchedulerView>('week');
	let readonly = $state(false);
	let hydrated = $state(false);
	let answer: ((accept: boolean) => void) | undefined;
	let pending = $state(false);
	let detailed = $state(false);
	let date = $state<string | undefined>('2026-03-09');
	onMount(() => {
		const query = new URLSearchParams(location.search);
		view = (query.get('view') as SchedulerView) ?? 'week';
		readonly = query.has('readonly');
		pending = query.has('pending');
		detailed = query.has('detail');
		if (query.has('today')) date = undefined;
		hydrated = true;
	});

	// A change past noon on Friday is refused; with `?pending`, a change waits.
	const canChange = ({ start }: SchedulerChange<Scheduler.SchedulerEvent>) =>
		!start.startsWith('2026-03-13');
</script>

{#snippet detail({ close }: { close: () => void })}
	<button type="button" onclick={close}>Done</button>
{/snippet}

<main class="p-2 sm:p-6" data-hydrated={hydrated || undefined}>
	<Scheduler.Root
		bind:events
		bind:view
		{readonly}
		{date}
		timeZone="America/Argentina/Buenos_Aires"
		firstDayOfWeek="mon"
		ranges={[
			{ start: '2026-03-09T12:00:00-03:00', end: '2026-03-09T13:00:00-03:00', label: 'Lunch' }
		]}
		{canChange}
		onEventChange={() =>
			pending ? new Promise<boolean>((resolve) => (answer = resolve)) : undefined}
		onCreate={() => {}}
		detail={detailed ? detail : undefined}
		classes={{ eventTitle: 'lab-title', day: 'lab-day' }}
	>
		<Scheduler.Header>
			<Scheduler.Heading />
			<Scheduler.TriggerToday />
			<Scheduler.TriggerPrevious />
			<Scheduler.TriggerNext />
		</Scheduler.Header>
		<Scheduler.TimeGrid class="h-136" nowLabel />
		<Scheduler.MonthGrid maxEvents={2} />
		<Scheduler.Agenda />
	</Scheduler.Root>
	<button type="button" onclick={() => answer?.(true)}>Answer</button>
</main>
