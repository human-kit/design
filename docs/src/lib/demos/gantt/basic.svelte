<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';

	let tasks = $state.raw<Gantt.GanttTask[]>([
		{ id: 1, title: 'Floor plan', start: '2026-03-02', end: '2026-03-06', tone: 'violet' },
		{ id: 2, title: 'City permit', start: '2026-03-09', end: '2026-03-13' },
		{ id: 3, title: 'Demolition', start: '2026-03-16', end: '2026-03-20', tone: 'teal' }
	]);
</script>

<Gantt.Root bind:tasks defaultDate="2026-03-02" scale="week" class="w-full min-w-0">
	<Gantt.Chart />
</Gantt.Root>
