<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import { onMount } from 'svelte';
	import * as Scheduler from '@registry/ui/scheduler';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import type { SchedulerChange, SchedulerView } from '@human-kit/ui/scheduler';
	import { agenda, type Visit } from './data';

	const zone = 'America/Argentina/Buenos_Aires';

	let events = $state.raw<Visit[]>(agenda(zone));
	let view = $state<SchedulerView>('day');
	let date = $state<string | undefined>();
	let nextId = 1000;
	const create = ({ start, end }: SchedulerChange<Visit>) =>
		(events = [...events, { id: nextId++, title: 'New visit', start, end, tone: 'gray' }]);

	let hydrated = $state(false);
	// A desktop has room for the week; a phone starts on the day.
	onMount(() => {
		if (matchMedia('(min-width: 1024px)').matches) view = 'week';
		const query = new URLSearchParams(location.search);
		view = (query.get('view') as SchedulerView) ?? view;
		date = query.get('date') ?? date;
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
</svelte:head>

{#snippet detail({ event, close }: { event: Visit; close: () => void })}
	<div class="flex flex-col gap-3">
		{#if event.place}
			<p class="flex items-center gap-2">
				<MapPin class="text-ink-subtle size-4 shrink-0" aria-hidden="true" />{event.place}
			</p>
		{/if}
		{#if event.people}
			<ul class="flex flex-col gap-2">
				{#each event.people as person (person)}
					<li class="flex items-center gap-2">
						<Avatar.Root name={person} size="sm" decorative />
						{person}
					</li>
				{/each}
			</ul>
		{/if}
		{#if event.note}
			<p class="text-ink-muted flex gap-2">
				<NotebookPen
					class="text-ink-subtle mt-0.5 size-4 shrink-0"
					aria-hidden="true"
				/>{event.note}
			</p>
		{/if}
		<div class="flex justify-between gap-2 pt-1">
			<Button.Root
				variant="ghost"
				class="text-danger-ink"
				onclick={() => {
					events = events.filter((other) => other.id !== event.id);
					close();
				}}>Delete</Button.Root
			>
			<Button.Root variant="outline" onclick={close}>Open chart</Button.Root>
		</div>
	</div>
{/snippet}

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-3 px-2 py-3 sm:max-w-3xl sm:p-6 lg:max-w-6xl lg:px-8"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3 px-2 sm:px-0">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Clínica Belgrano</h1>
	</header>
	<LocaleProvider locale="en-US">
		<Scheduler.Root
			bind:events
			bind:view
			bind:date
			timeZone={zone}
			firstDayOfWeek="mon"
			onCreate={create}
			{detail}
			class="w-full"
		>
			<Scheduler.Header>
				<Scheduler.Heading />
				<ToggleGroup.Root
					variant="segment"
					class="@max-2xl/toolbar:order-last @max-2xl/toolbar:w-full @max-2xl/toolbar:*:flex-1"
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
				<div class="flex items-center gap-0.5">
					<Scheduler.TriggerPrevious />
					<Scheduler.TriggerToday />
					<Scheduler.TriggerNext />
				</div>
			</Scheduler.Header>
			<Scheduler.TimeGrid class="h-[min(34rem,calc(100dvh-15rem))] lg:h-[38rem]" />
			<Scheduler.MonthGrid maxEvents={3} />
			<Scheduler.Agenda class="max-h-[min(34rem,calc(100dvh-13rem))]" />
		</Scheduler.Root>
	</LocaleProvider>
</main>
