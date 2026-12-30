import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Scheduler from '$lib/components/ui/scheduler';
</${'script'}>

<Scheduler.Root bind:events timeZone="America/Argentina/Buenos_Aires">
	<Scheduler.Header>
		<Scheduler.Heading />
		<Scheduler.TriggerPrevious />
		<Scheduler.TriggerNext />
	</Scheduler.Header>
	<Scheduler.TimeGrid />
</Scheduler.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A day',
			description:
				'Events have a start and an end with an offset. Drag one to move it, or its edge to resize it.'
		},
		agenda: {
			title: 'Agenda with details',
			description:
				'`view="agenda"` lists the days. The `detail` snippet is what opens when an event is pressed.'
		},
		resources: {
			title: 'A column for each room',
			description:
				'`resources` splits each day, and `ranges` marks time behind the events. A blocked range takes no event; one with `blocked: false` only tints.'
		},
		month: {
			title: 'Read only',
			description:
				'`readonly` keeps the events where they are. In a month, what does not fit goes behind a button that opens the day.'
		}
	},
	guidelines: [
		'Give `timeZone` on a page that a server renders, or the events come after the page starts.',
		'Give each event a `title`. A `tone` of the badge colours it; blue without one.',
		'Give `onCreate` for the reader to select empty time.',
		'Change the geometry with its CSS variables on the root: `--scheduler-slot-height`, `--scheduler-event-height`, `--scheduler-column-width`, `--scheduler-day-label-height` and `--scheduler-axis-width`.',
		'On a phone a week shows three days at a time, unless `days` says otherwise, and a month shows dots, with the events of the day tapped listed under it. With a column per resource the grid scrolls sideways at `--scheduler-column-width`, and a swipe scrolls it in place of turning the page.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Into and out of the events, which are one stop.' },
		{ keys: 'Arrow keys', description: 'Move between events.' },
		{ keys: '`Enter`', description: 'Press an event.' },
		{
			keys: '`Space`',
			description:
				'Pick an event up and put it down. Arrows move it, `Shift` with arrows resizes it.'
		},
		{ keys: '`Escape`', description: 'Put a picked-up event back.' }
	],
	accessibility: [
		'The events are one stop for `Tab`, and the arrows move between them. `Enter` presses one and `Space` picks it up, to move with the arrows and to resize with `Shift`.',
		'A live region tells each move, drop and refused change.',
		'A swipe and a zoom have their buttons: the arrows, the view control and the day headers. With reduced motion nothing slides or zooms.',
		'The month is a grid of days. Today is marked with `aria-current`, not only with a colour.'
	],
	api: [
		{
			part: 'Scheduler.Root',
			note: 'Plus the other props of `Scheduler.Root` of `@human-kit/ui`.',
			props: [
				{ name: 'events', type: 'SchedulerEvent[]', description: 'The events. Bindable.' },
				{
					name: 'view',
					type: "'day' | 'week' | 'month' | 'agenda'",
					default: "'week'",
					description: 'The view on the screen. Bindable.'
				},
				{
					name: 'variant',
					type: "'ghost' | 'outline'",
					default: "'outline'",
					description: 'The views alone, or on a card.'
				},
				{
					name: 'detail',
					type: 'Snippet<[{ event, close }]>',
					description:
						'What a pressed event shows under its title and time: a popover beside it, or a sheet on a phone.'
				},
				{
					name: 'classes',
					type: 'SchedulerClasses',
					description: 'A class for each element, over the kit’s own.'
				},
				{
					name: 'event',
					type: 'Snippet<[SchedulerItem]>',
					description: 'Your own event. Put one `Scheduler.Event` in it.'
				}
			]
		},
		{
			part: 'Scheduler.TimeGrid',
			note: 'The day and the week. 32rem high unless you say otherwise.',
			props: [
				{ name: 'scrollTime', type: 'string', default: "'07:45'", description: 'The first hour.' },
				{ name: 'hideAllDay', type: 'boolean', default: 'false', description: 'No all-day row.' },
				{
					name: 'nowLabel',
					type: 'boolean | Snippet<[string]>',
					default: 'true',
					description: 'The current time on the column of hours.'
				},
				{
					name: 'dayStrip',
					type: 'boolean',
					default: 'true',
					description: 'The week over the day view, to pick a day. Not with resources.'
				}
			]
		},
		{
			part: 'Scheduler.MonthGrid',
			props: [
				{
					name: 'maxEvents',
					type: 'number',
					default: '3',
					description: 'The events of a day before the “more” button.'
				}
			]
		},
		{
			part: 'Scheduler.Agenda',
			note: 'The days with events, as a list.',
			props: []
		},
		{
			part: 'Scheduler.Header, Heading, TriggerPrevious, TriggerNext, TriggerToday',
			note: 'The row over the views, its dates and its buttons.',
			props: []
		}
	]
};
