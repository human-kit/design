<script lang="ts">
	import * as Scheduler from '@registry/ui/scheduler';

	const at = (time: string) => `2026-03-09T${time}:00-03:00`;

	let events = $state.raw<Scheduler.SchedulerEvent[]>([
		{ id: 1, title: 'Scan: Martina Sosa', start: at('09:00'), end: at('10:00') },
		{ id: 2, title: 'Consultation', start: at('10:30'), end: at('11:30'), tone: 'teal' },
		{ id: 3, title: 'Team meeting', start: at('12:00'), end: at('13:00'), tone: 'green' }
	]);
</script>

<Scheduler.Root
	bind:events
	view="day"
	date="2026-03-09"
	timeZone="America/Argentina/Buenos_Aires"
	class="w-full min-w-0"
>
	<Scheduler.TimeGrid class="h-80" scrollTime="08:45" hideAllDay />
</Scheduler.Root>
