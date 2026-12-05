import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Clock from '$lib/components/ui/clock';

	let time = $state<string | null>('09:30');
</${'script'}>

<Clock.Root label="Appointment" bind:value={time} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		limits: {
			title: 'Steps and limits',
			description:
				'`minuteStep` keeps only the minutes the schedule books, and `minValue` and `maxValue` turn off the times outside opening hours. A time outside them stays on the wheel, greyed out, so the wheel keeps its order.'
		}
	},
	guidelines: [
		'Use `Clock.Root` when picking the time is the whole task: on its own in a panel, or beside a calendar. In a row of form fields, use the time picker, which opens these same wheels from a field.',
		'Use the `outline` variant when the clock stands on the page, `filled` for one that should read lighter than a card, and `ghost` inside a card or a popover that already draws a box.',
		'Set `minuteStep` to what the schedule books, 5 or 15. Sixty rows of minutes make a long wheel for a choice that has four answers.',
		'Leave `hourCycle` to the locale unless the product fixes one. A clinic that prints 24-hour times everywhere should ask for them here too.',
		'Ask for seconds with `granularity="second"` only when they mean something, as in a lab log.'
	],
	accessibility: [
		'Each wheel is a `role="spinbutton"` with its value, its text and its limits, so a screen reader reads "9 hours" and not a list of numbers.',
		'Up and Down step the focused wheel, Home and End go to its first and last value, and Left and Right move between the wheels.',
		'`label` names the clock through `aria-labelledby`. Without it, give the clock an `aria-label`.',
		'The keyboard focus is drawn inside the chosen row, as a ring outside it would be cut by the scroll of the wheel.',
		'`disabled` takes every wheel out of the tab order and dims the clock.'
	],
	api: [
		{
			part: 'Clock.Root',
			note: '`class` styles the outer box, with the label. Every other attribute of a `<div>`, `aria-label` among them, goes on the element that holds the wheels.',
			props: [
				{
					name: 'value',
					type: 'string | null',
					description: 'The time, as `HH:mm` or `HH:mm:ss` on 24 hours. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | null',
					description: 'The time at the start, when no `value` is given.'
				},
				{
					name: 'onChange',
					type: '(value: string | null) => void',
					description: 'Runs each time a wheel settles on a new value.'
				},
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description:
						'A card of its own around the wheels, a soft grey, or the wheels straight on the surface.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name over the clock.'
				},
				{
					name: 'granularity',
					type: "'hour' | 'minute' | 'second'",
					default: "'minute'",
					description: 'The smallest unit it asks for. `hour` gives values as `HH:00`.'
				},
				{
					name: 'hourCycle',
					type: '12 | 24',
					description:
						'Hours to 12 with a day-period wheel, or to 24. Without it, the locale decides.'
				},
				{
					name: 'hourStep',
					type: 'number',
					default: '1',
					description: 'The step between the hours of the wheel.'
				},
				{
					name: 'minuteStep',
					type: 'number',
					default: '1',
					description: 'The step between the minutes of the wheel.'
				},
				{
					name: 'secondStep',
					type: 'number',
					default: '1',
					description: 'The step between the seconds of the wheel.'
				},
				{
					name: 'minValue',
					type: 'string',
					description: 'The earliest time it takes, as `HH:mm`. Limits do not wrap past midnight.'
				},
				{
					name: 'maxValue',
					type: 'string',
					description: 'The latest time it takes, as `HH:mm`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns every wheel off.'
				}
			]
		}
	]
};
