<!-- A fixture for the end-to-end tests, not a page of the docs: the cases that are hard to draw.
     `?scale=`, `?rows`, `?readonly`, `?pending`, `?today`. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Gantt from '@registry/ui/gantt';
	import { bookings, dependencies, rooms, tasks as initial } from '$lib/demos/gantt/data';

	let tasks = $state.raw(initial);
	let shared = $state(false);
	let scale = $state<'hour' | 'day' | 'week' | 'month'>('day');
	let readonly = $state(false);
	let pending = $state(false);
	let today = $state(false);
	let hydrated = $state(false);
	let answer: ((accept: boolean) => void) | undefined;
	onMount(() => {
		const query = new URLSearchParams(location.search);
		shared = query.has('rows');
		if (shared) tasks = bookings;
		scale = (query.get('scale') as typeof scale) ?? (shared ? 'hour' : 'day');
		readonly = query.has('readonly');
		pending = query.has('pending');
		today = query.has('today');
		hydrated = true;
	});
</script>

<main class="p-2 sm:p-6" data-hydrated={hydrated || undefined}>
	<Gantt.Root
		bind:tasks
		rows={shared ? rooms : undefined}
		dependencies={shared ? undefined : dependencies}
		{scale}
		{readonly}
		timeZone="America/Argentina/Buenos_Aires"
		firstDayOfWeek="mon"
		canChange={({ start }) => !start.startsWith('2026-04')}
		onTaskChange={() =>
			pending ? new Promise<boolean>((resolve) => (answer = resolve)) : undefined}
		classes={{ barTitle: 'lab-title', toggle: 'lab-toggle', bar: 'lab-bar' }}
		defaultDate={today ? undefined : shared ? '2026-03-09' : '2026-03-02'}
	>
		<Gantt.Header>
			<span class="me-auto ps-2 font-medium">Lab</span>
			<Gantt.TriggerToday />
			<Gantt.TriggerZoomOut />
			<Gantt.TriggerZoomIn />
		</Gantt.Header>
		<Gantt.Chart nowLabel />
	</Gantt.Root>
	<button type="button" onclick={() => answer?.(true)}>Answer</button>
</main>
