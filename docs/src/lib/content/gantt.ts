import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Gantt from '$lib/components/ui/gantt';
</${'script'}>

<Gantt.Root bind:tasks {dependencies}>
	<Gantt.Header>
		<Gantt.TriggerToday />
		<Gantt.TriggerZoomOut />
		<Gantt.TriggerZoomIn />
	</Gantt.Header>
	<Gantt.Chart />
</Gantt.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A plan',
			description: 'Tasks with a start and an end. Drag a bar to move it, or an edge to resize it.'
		},
		dependencies: {
			title: 'Groups, progress and dependencies',
			description:
				'`parentId` nests a task under another, `progress` fills its bar, `dependencies` draws the arrows and `milestone` marks a day.'
		},
		rows: {
			title: 'Shared rows',
			description:
				'With `rows`, many tasks share a row, such as the bookings of a room. A row grows where two overlap.'
		}
	},
	guidelines: [
		'Give each task a `title`. A `tone` of the badge colours its bar; blue without one.',
		'Give `timeZone` when tasks have a time and a server renders the page.',
		'Give `defaultDate` for the chart to open somewhere else than today.',
		'Change the geometry with its CSS variables on the root: `--gantt-row-height`, `--gantt-bar-height`, `--gantt-summary-height`, `--gantt-unit-height`, `--gantt-label-width`, `--gantt-indent` and `--gantt-resize-size`.',
		'Keep your own classes for a part in `classes`: they merge with the kit’s.',
		'On a phone the column of names folds to a rail, with its button or a swipe along the names. A pinch on the chart changes the scale about the fingers, thus the chart does not take the browser’s own pinch.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Into and out of the chart, which is one stop.' },
		{ keys: 'Arrow keys', description: 'Move between rows and tasks.' },
		{ keys: '`Enter`', description: 'Press a task.' },
		{
			keys: '`Space`',
			description: 'Pick a task up and put it down. Arrows move it, `Shift` with arrows resizes it.'
		},
		{ keys: '`Escape`', description: 'Put a picked-up task back.' }
	],
	accessibility: [
		'The chart is a tree grid with one stop for `Tab`. The arrows move between rows and tasks, `Enter` presses a task and `Space` picks it up, to move with the arrows and to resize with `Shift`.',
		'Each task says its title, its dates, its progress and what it depends on. A live region tells each move and refused change.',
		'A swipe and a pinch have their buttons. With reduced motion nothing slides or stretches.'
	],
	api: [
		{
			part: 'Gantt.Root',
			note: 'Plus the other props of `Gantt.Root` of `@human-kit/ui`.',
			props: [
				{ name: 'tasks', type: 'GanttTask[]', description: 'The tasks. Bindable.' },
				{
					name: 'scale',
					type: "'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year'",
					default: "'day'",
					description: 'The unit of one column. Bindable.'
				},
				{ name: 'rows', type: 'GanttRow[]', description: 'Shared rows, by `rowId`.' },
				{
					name: 'dependencies',
					type: 'GanttDependency[]',
					description: 'The lines between tasks.'
				},
				{
					name: 'variant',
					type: "'ghost' | 'outline'",
					default: "'outline'",
					description: 'The chart alone, or on a card.'
				},
				{
					name: 'classes',
					type: 'GanttClasses',
					description: 'A class for each element, over the kit’s own.'
				}
			]
		},
		{
			part: 'Gantt.Chart',
			note: 'At most 32rem high unless you say otherwise.',
			props: [
				{ name: 'bar', type: 'Snippet<[GanttItem]>', description: 'Your own bar, a `Gantt.Bar`.' },
				{ name: 'label', type: 'Snippet<[GanttRowItem]>', description: 'The name of a row.' },
				{ name: 'labelHeader', type: 'Snippet', description: 'The header of the names.' },
				{
					name: 'nowLabel',
					type: 'boolean | Snippet<[string]>',
					default: 'false',
					description: 'The current time on the scale.'
				}
			]
		},
		{
			part: 'Gantt.Header, TriggerZoomIn, TriggerZoomOut, TriggerToday, TriggerMore, Bar, Toggle',
			note: 'The row over the chart, its buttons, and the parts for your own bar or row. `TriggerMore` puts today and the zoom in one menu, for a narrow toolbar.',
			props: []
		}
	]
};
