import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Calendar from '$lib/components/ui/calendar';

	let value = $state<string | null>('2026-11-20');
</${'script'}>

<Calendar.Root aria-label="Appointment day" bind:value />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		locale: {
			title: 'Locale',
			description:
				'Wrap the calendar in a `LocaleProvider`: the month, the weekdays and the first day of the week follow it, here in Argentine Spanish, German and Arabic. In a right-to-left page the arrows turn with it.'
		},
		range: {
			title: 'Range and closed days',
			description:
				'`selectionMode="range"` takes a `{ start, end }`: the first press sets one end, the second the other, and the days between join into one band. `isDateUnavailable` keeps days in sight that cannot be taken, here the weekends.'
		}
	},
	guidelines: [
		'Use a calendar where the month stands on the page, as in a booking screen. In a form, use a date picker: it holds the same month in a popover behind a field.',
		'Use `outline` for a month on the page, `filled` for one that should read lighter than a card, and `ghost` inside a popover or a card that already has a box.',
		'Dates are `YYYY-MM-DD` strings, with no time and no zone, so a day never shifts by the user’s offset.',
		'Use `minValue` and `maxValue` for a window, and `isDateUnavailable` for single days that are taken or closed.',
		'Show two months with `visibleMonths={2}` for a range that often crosses a month’s end.',
		'The month names, the weekdays and the first day of the week come from the locale: wrap the app in a `LocaleProvider`, or set `firstDayOfWeek`.',
		'On a touch screen the month follows a finger drawn across the days, and lands on the side it was thrown to. A short swipe turns back.',
		'The ends of a chosen range are dragged to another day, by a finger or the mouse.'
	],
	accessibility: [
		'Each month is a `grid` named by its heading. Today carries `aria-current="date"`, and the weekday over each column is named in full.',
		'The days take one tab stop. The arrows move a day or a week, `Home` and `End` go to the first and the last day of the month, `PageUp` and `PageDown` change the month, and `Enter` or `Space` pick the day.',
		'In a range, the keys move the far end of the band until `Enter` or `Space` confirm it.',
		'An unavailable day is `aria-disabled`, and stays reachable by the keyboard so a screen reader user finds it.',
		'The two month arrows are buttons named by `previousLabel` and `nextLabel`.',
		'Give the calendar an `aria-label` that says what the day is for.'
	],
	api: [
		{
			part: 'Calendar.Root',
			note: 'It takes these props alone; `class` goes on the root.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description: 'On a card of its own, on a soft grey, or the month alone.'
				},
				{
					name: 'selectionMode',
					type: "'single' | 'range'",
					default: "'single'",
					description: 'One day, or a stretch of days.'
				},
				{
					name: 'value',
					type: 'string | { start?: string; end?: string } | null',
					description: 'The chosen day, or the range, as `selectionMode` says. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | { start?: string; end?: string }',
					description: 'The choice at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value) => void',
					description: 'Called with the new day or range when the user picks.'
				},
				{
					name: 'visibleMonths',
					type: 'number',
					default: '1',
					description: 'How many months show side by side.'
				},
				{
					name: 'showOutsideDays',
					type: 'boolean',
					default: 'false',
					description: 'Fills the first and the last week with the days of the months around it.'
				},
				{
					name: 'weekdayStyle',
					type: "'narrow' | 'short' | 'long'",
					default: "'short'",
					description:
						'How the weekdays are written. A name never widens its column: when one does not fit, all are written shorter, down to a letter, and a screen reader still reads them whole.'
				},
				{
					name: 'firstDayOfWeek',
					type: "'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'",
					description: 'The first column. Without it, the locale’s.'
				},
				{
					name: 'monthHeadingStyle',
					type: "'month-year' | 'composed'",
					default: "'month-year'",
					description:
						'`month-year` writes the month, then the year. `composed` joins them as the locale does, as in "noviembre de 2026".'
				},
				{
					name: 'minValue',
					type: 'string',
					description: 'The first day that can be picked. The arrows and the focus stop there.'
				},
				{
					name: 'maxValue',
					type: 'string',
					description: 'The last day that can be picked.'
				},
				{
					name: 'isDateUnavailable',
					type: '(date: string) => boolean',
					description: 'Marks the days that show and cannot be picked.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off the whole calendar.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the choice and refuses changes.'
				},
				{
					name: 'previousLabel',
					type: 'string',
					default: 'labels.previousMonth',
					description: 'The name of the left arrow, read aloud.'
				},
				{
					name: 'nextLabel',
					type: 'string',
					default: 'labels.nextMonth',
					description: 'The name of the right arrow, read aloud.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'What the day is for.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id of the root.'
				}
			]
		}
	]
};
