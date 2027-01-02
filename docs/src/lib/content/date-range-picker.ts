import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as DateRangePicker from '$lib/components/ui/date-range-picker';

	let dates = $state<{ start: string; end: string } | null>(null);
</${'script'}>

<DateRangePicker.Root aria-label="Treatment dates" bind:value={dates} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` says where the months show. `popover`, under the field, is for a mouse. `sheet`, from the bottom of the screen, and `dialog`, in the middle of it, head the calendar with the start and the end, the one being picked ringed; a phone shows one month there, with the arrows or a swipe to the next. Left alone it is `auto`: the popover on every screen. The ends of the range are dragged to other days. A sheet, a dialog and a popover under a finger stay open at the second day and close by `Done`; a popover under a mouse closes there.'
		},
		locale: {
			title: 'Locale',
			description:
				'Wrap the picker in a `LocaleProvider`: both ends are written as the locale writes a date, and the calendars follow it. The value stays `YYYY-MM-DD` in every one.'
		}
	},
	guidelines: [
		'Use the date range picker for a stretch with a start and an end: a treatment, a leave, the period of a report. For one day, use the date picker.',
		'Keep two months side by side where there is room: a stretch that crosses the end of a month is then picked in one view. Show one with `visibleMonths={1}` in a narrow column.',
		'Use the `filled` variant in a form, `ghost` in a toolbar and `underline` in a form drawn with lines.',
		'Rename `startLabel` and `endLabel` to what the dates mean, "Check-in" and "Check-out", when the general words read poorly.',
		'In a form, give `startName` and `endName`: each date travels in a hidden input of its own.'
	],
	accessibility: [
		'The range is a group named by `aria-label`. Each date in it is a group of its own, named by `startLabel` and `endLabel`.',
		'Each part of a date is a `role="spinbutton"`: digits fill it and move on, Up and Down step it, Left and Right move between the parts.',
		'In the calendar, the first press starts the range, the arrows stretch it, and Enter or Space ends it.',
		'An unavailable day still takes the focus and is read as disabled, so the grid has no holes.',
		'The calendar button and the month arrows are named by `triggerLabel`, `previousLabel` and `nextLabel`, so each can be translated.'
	],
	api: [
		{
			part: 'DateRangePicker.Root',
			note: '`class` styles the box. The picker takes only these props: there is no passthrough of other attributes.',
			props: [
				{
					name: 'value',
					type: '{ start: string; end: string } | null',
					description:
						'The two dates, each as `YYYY-MM-DD`, or `null` while there is no whole range. Bindable.'
				},
				{
					name: 'defaultValue',
					type: '{ start: string; end: string } | null',
					description: 'The range at the start, when no `value` is bound.'
				},
				{
					name: 'onChange',
					type: '(value: { start: string; end: string } | null) => void',
					description: 'Runs when the range changes, by typing or in the calendar.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description: 'The look of the box, as the input has.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height, matched to the buttons of each size.'
				},
				{
					name: 'visibleMonths',
					type: 'number',
					default: '2, or 1 on a phone',
					description:
						'How many months the calendar shows side by side. On a phone two of them stack and the panel scrolls, so it shows one unless you ask.'
				},
				{
					name: 'minValue',
					type: 'string',
					description: 'The first day that can be picked, as `YYYY-MM-DD`.'
				},
				{
					name: 'maxValue',
					type: 'string',
					description: 'The last day that can be picked, as `YYYY-MM-DD`.'
				},
				{
					name: 'isDateUnavailable',
					type: '(date: string) => boolean',
					description: 'Turns off the days it returns `true` for.'
				},
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the calendar shows. Bindable.'
				},
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Whether the calendar starts open, when no `open` is bound.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details: DateRangePickerOpenChangeDetails) => void',
					description: 'Runs when the calendar opens or closes.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description:
						'Closes the calendar once the range is complete. Left alone, only a popover under a mouse does: a sheet, a dialog and a popover under a finger stay open and show `Done`. Dragging an end never closes it.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks both dates as refused, for a `Field.Root` with an error.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the picker off.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the range and lets it be read, but not changed.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the range as a whole.'
				},
				{
					name: 'aria-describedby',
					type: 'string',
					description: 'The id of the hint or the error under it, read with each date.'
				},
				{
					name: 'startLabel',
					type: 'string',
					default: 'labels.startDate',
					description: 'The name of the first date, read aloud.'
				},
				{
					name: 'endLabel',
					type: 'string',
					default: 'labels.endDate',
					description: 'The name of the second date, read aloud.'
				},
				{
					name: 'startName',
					type: 'string',
					description: 'The name of the hidden input that carries the first date in a form.'
				},
				{
					name: 'endName',
					type: 'string',
					description: 'The name of the hidden input that carries the second date.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'Where the calendar shows: `auto` and `popover` are the popover under the field, on a phone too; `sheet` is a sheet from the bottom of the screen and `dialog` a panel in the middle of it. Decided as it opens.'
				},
				{
					name: 'sheetTitle',
					type: 'string',
					description:
						'The title of the sheet and of the dialog. The default is the name of the field.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: 'labels.done',
					description:
						'The words of the button that closes the sheet, the dialog and a popover that stays open.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description: 'The class of the sheet.'
				},
				{
					name: 'dialogClass',
					type: 'string',
					description: 'The class of the dialog, as a width of its own.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind the sheet and the dialog: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'triggerLabel',
					type: 'string',
					default: 'labels.chooseDates',
					description: 'The name of the calendar button, read aloud.'
				},
				{
					name: 'previousLabel',
					type: 'string',
					default: 'labels.previousMonth',
					description: 'The name of the arrow to the month before.'
				},
				{
					name: 'nextLabel',
					type: 'string',
					default: 'labels.nextMonth',
					description: 'The name of the arrow to the month after.'
				}
			]
		}
	]
};
