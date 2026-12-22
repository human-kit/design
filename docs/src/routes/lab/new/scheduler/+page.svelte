<script lang="ts">
	import { onMount } from 'svelte';
	import * as Scheduler from '@registry/ui/scheduler';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import type { SchedulerChange, SchedulerView } from '@human-kit/ui/scheduler';
	import { events as initial } from '$lib/demos/scheduler/data';

	// A fuller week than the docs demo, so every view has something to show.
	const more = (
		[
			['10', '11:00', '11:45', 'Scan: Julieta Paz', 'blue'],
			['10', '14:00', '15:30', 'Lab review', 'gray'],
			['11', '08:30', '09:30', 'Retrieval: Lucía Vera', 'pink'],
			['11', '15:00', '16:00', 'Consultation: Sofía Luna', 'teal'],
			['12', '11:00', '12:00', 'Scan: Camila Ríos', 'blue'],
			['12', '14:30', '15:00', 'Call the lab', 'amber'],
			['13', '09:00', '10:00', 'Morning round', 'gray'],
			['13', '14:00', '15:00', 'Team meeting', 'green']
		] as const
	).map(([day, from, to, title, tone], i) => ({
		id: 50 + i,
		title,
		tone,
		start: `2026-03-${day}T${from}:00-03:00`,
		end: `2026-03-${day}T${to}:00-03:00`
	}));

	let events = $state.raw<Scheduler.SchedulerEvent[]>([...initial, ...more]);
	let view = $state<SchedulerView>('day');
	let nextId = 100;
	const create = ({ start, end }: SchedulerChange<Scheduler.SchedulerEvent>) =>
		(events = [...events, { id: nextId++, title: 'New event', start, end }]);

	// A desktop has room for the week; a phone starts on the day.
	onMount(() => {
		if (matchMedia('(min-width: 1024px)').matches) view = 'week';
	});

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4 lg:max-w-6xl lg:px-8"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Scheduler</h1>
	</header>
	<Scheduler.Root
		bind:events
		bind:view
		date="2026-03-09"
		timeZone="America/Argentina/Buenos_Aires"
		firstDayOfWeek="mon"
		onCreate={create}
		class="w-full"
	>
		<Scheduler.Header>
			<Scheduler.Heading />
			<ToggleGroup.Root
				variant="segment"
				class="@max-md/toolbar:order-last"
				selectionMode="single"
				value={[view]}
				onChange={(value) => value[0] && (view = value[0] as SchedulerView)}
				aria-label="View"
			>
				<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
				<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
				<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
				<ToggleGroup.Item value="agenda">Agenda</ToggleGroup.Item>
			</ToggleGroup.Root>
			<div class="flex items-center gap-1">
				<Scheduler.TriggerToday />
				<Scheduler.TriggerPrevious />
				<Scheduler.TriggerNext />
			</div>
		</Scheduler.Header>
		<Scheduler.TimeGrid class="h-112 lg:h-[38rem]" />
		<Scheduler.MonthGrid maxEvents={3} />
		<Scheduler.Agenda class="max-h-112" />
	</Scheduler.Root>
</main>
