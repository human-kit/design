<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import { onMount, tick } from 'svelte';
	import * as Scheduler from '@registry/ui/scheduler';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import type { SchedulerChange, SchedulerView } from '@human-kit/ui/scheduler';
	import { agenda, type Visit } from './agenda';

	const zone = 'America/Argentina/Buenos_Aires';

	// The server and the first paint draw a fixed day, so they agree. Today takes over after.
	const sample = '2026-03-11';
	let events = $state.raw<Visit[]>(agenda(sample));
	let view = $state<SchedulerView>('day');
	let date = $state<string | undefined>(sample);
	let nextId = 1000;
	const create = ({ start, end }: SchedulerChange<Visit>) =>
		(events = [...events, { id: nextId++, title: 'New visit', start, end, tone: 'gray' }]);

	let { startView, startDate }: { startView?: SchedulerView; startDate?: string } = $props();
	// A page that asks for a view or a day, as the lab does from its address.
	$effect(() => {
		if (startView) view = startView;
		if (startDate) date = startDate;
	});
	let ready = $state(false);
	onMount(async () => {
		const today = new Intl.DateTimeFormat('en-CA', { timeZone: zone, dateStyle: 'short' }).format(
			new Date()
		);
		events = agenda(today);
		// A desktop has room for the week; a phone starts on the day.
		view = matchMedia('(min-width: 1024px)').matches ? 'week' : 'day';
		date = today;
		await tick();
		requestAnimationFrame(() => (ready = true));
	});
</script>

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

<div class="text-body text-ink flex w-full max-w-6xl flex-col gap-3 text-left">
	<p class="text-heading px-1 font-medium">Clínica Belgrano</p>
	<LocaleProvider locale="en-US">
		<div class={['w-full', ready ? 'arrived' : 'awaiting']}>
			<Scheduler.Root
				bind:events
				bind:view
				bind:date
				timeZone={zone}
				firstDayOfWeek="mon"
				onCreate={create}
				{detail}
				class={[
					'w-full',
					// One height for a day and a week, so the move from one to the other shifts nothing.
					view === 'day' || view === 'week' ? 'lg:h-[42.5rem]' : ''
				].join(' ')}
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
				<Scheduler.TimeGrid
					class="h-[min(34rem,calc(100dvh-15rem))] lg:h-auto lg:min-h-0 lg:flex-1"
				/>
				<Scheduler.MonthGrid maxEvents={3} />
				<Scheduler.Agenda class="max-h-[min(34rem,calc(100dvh-13rem))]" />
			</Scheduler.Root>
		</div>
	</LocaleProvider>
</div>

<style>
	/* The server cannot know today: with script on, what is dated stays unseen until it is moved,
	   in a box already its size. Without script, or if it never arrives, the plan as written. */
	@media (scripting: enabled) {
		.awaiting > :global(* > *) {
			visibility: hidden;
			animation: late 0s 10s forwards;
		}
	}
	.arrived > :global(* > *) {
		animation: arrive 200ms ease-out;
	}
	@keyframes late {
		to {
			visibility: visible;
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
		}
	}
</style>
