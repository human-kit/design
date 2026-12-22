<script lang="ts">
	import * as Scheduler from '@registry/ui/scheduler';

	const at = (time: string) => `2026-03-09T${time}:00-03:00`;

	let events = $state.raw<Scheduler.SchedulerEvent[]>([
		{ id: 1, title: 'Sosa', start: at('08:30'), end: at('09:30'), resourceId: 'a' },
		{ id: 2, title: 'Ríos', start: at('10:00'), end: at('11:30'), resourceId: 'a', tone: 'pink' },
		{ id: 3, title: 'Paz', start: at('09:00'), end: at('10:00'), resourceId: 'b', tone: 'teal' },
		{ id: 4, title: 'Luna', start: at('11:00'), end: at('11:15'), resourceId: 'b', tone: 'amber' }
	]);
	const ranges = [
		{ start: at('12:00'), end: at('13:00'), label: 'Lunch' },
		{ start: at('08:00'), end: at('09:00'), resourceId: 'b', label: 'Cleaning' },
		{ start: at('13:00'), end: at('15:00'), resourceId: 'a', blocked: false, label: 'On call' }
	];
</script>

<Scheduler.Root
	bind:events
	view="day"
	date="2026-03-09"
	timeZone="America/Argentina/Buenos_Aires"
	resources={[
		{ id: 'a', title: 'Room 1' },
		{ id: 'b', title: 'Room 2' }
	]}
	{ranges}
	dayStart="08:00"
	dayEnd="16:00"
	class="w-full"
>
	<Scheduler.TimeGrid class="h-96" scrollTime="08:00" hideAllDay />
</Scheduler.Root>
