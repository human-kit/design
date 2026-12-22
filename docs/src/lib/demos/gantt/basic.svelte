<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import { dependencies, tasks as initial } from './data';

	let tasks = $state.raw(initial);
	let scale = $state<'day' | 'week' | 'month'>('day');
</script>

<Gantt.Root
	defaultDate="2026-03-02"
	bind:tasks
	{scale}
	{dependencies}
	scales={['day', 'week', 'month']}
	onScaleChange={(next) => (scale = next as typeof scale)}
	firstDayOfWeek="mon"
	class="w-full"
>
	<Gantt.Header>
		<span class="me-auto ps-2 font-medium">Embryology lab</span>
		<ToggleGroup.Root
			variant="segment"
			size="sm"
			selectionMode="single"
			aria-label="Scale"
			value={[scale]}
			onChange={(value) => value[0] && (scale = value[0] as typeof scale)}
		>
			<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
			<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
			<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
		</ToggleGroup.Root>
		<Gantt.TriggerToday />
		<Gantt.TriggerZoomOut />
		<Gantt.TriggerZoomIn />
	</Gantt.Header>
	<Gantt.Chart />
</Gantt.Root>
