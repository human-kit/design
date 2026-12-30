<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';

	let tasks = $state.raw<Gantt.GanttTask[]>([
		{ id: 'works', title: 'Laboratory', tone: 'blue' },
		{
			id: 1,
			title: 'Clean room',
			parentId: 'works',
			start: '2026-03-02',
			end: '2026-03-11',
			progress: 100
		},
		{
			id: 2,
			title: 'Incubators',
			parentId: 'works',
			start: '2026-03-12',
			end: '2026-03-18',
			progress: 40
		},
		{
			id: 3,
			title: 'Calibration',
			parentId: 'works',
			start: '2026-03-19',
			end: '2026-03-24'
		},
		{ id: 4, title: 'First patient', start: '2026-03-26', milestone: true, tone: 'pink' }
	]);
	const dependencies: Gantt.GanttDependency[] = [
		{ from: 1, to: 2 },
		{ from: 2, to: 3 },
		{ from: 3, to: 4 }
	];
</script>

<Gantt.Root
	bind:tasks
	{dependencies}
	defaultDate="2026-03-02"
	scale="week"
	firstDayOfWeek="mon"
	class="w-full min-w-0"
>
	<Gantt.Chart />
</Gantt.Root>
