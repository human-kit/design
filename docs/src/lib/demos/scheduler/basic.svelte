<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Scheduler from '@registry/ui/scheduler';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import type { SchedulerChange, SchedulerView } from '@human-kit/ui/scheduler';
	import { events as initial } from './data';

	let events = $state.raw(initial);
	let view = $state<SchedulerView>('week');
	let nextId = 100;

	function create({ start, end }: SchedulerChange<Scheduler.SchedulerEvent>) {
		events = [...events, { id: nextId++, title: 'New event', start, end }];
	}
</script>

{#snippet detail({ event, close }: { event: Scheduler.SchedulerEvent; close: () => void })}
	<Button.Root
		variant="ghost"
		class="text-danger-ink self-start"
		onclick={() => {
			events = events.filter((other) => other.id !== event.id);
			close();
		}}
	>
		Delete
	</Button.Root>
{/snippet}

<Scheduler.Root
	bind:events
	bind:view
	date="2026-03-11"
	timeZone="America/Argentina/Buenos_Aires"
	firstDayOfWeek="mon"
	onCreate={create}
	{detail}
	class="w-full"
>
	<Scheduler.Header>
		<Scheduler.Heading />
		<!-- In a narrow card the views go under the date and its arrows. -->
		<ToggleGroup.Root
			variant="segment"
			class="@max-md/toolbar:order-last @max-md/toolbar:w-full @max-md/toolbar:*:flex-1"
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
	<Scheduler.TimeGrid class="h-112" />
	<Scheduler.MonthGrid maxEvents={2} />
	<Scheduler.Agenda class="max-h-112" />
</Scheduler.Root>
