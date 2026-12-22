<script lang="ts">
	import * as Scheduler from '@registry/ui/scheduler';
	import { events } from './data';
</script>

<Scheduler.Root
	{events}
	view="month"
	date="2026-03-11"
	timeZone="America/Argentina/Buenos_Aires"
	firstDayOfWeek="mon"
	readonly
	class="w-full"
>
	<Scheduler.Header>
		<Scheduler.Heading />
		<Scheduler.TriggerPrevious />
		<Scheduler.TriggerNext />
	</Scheduler.Header>
	<Scheduler.MonthGrid />
	<Scheduler.TimeGrid class="h-96" />
</Scheduler.Root>
