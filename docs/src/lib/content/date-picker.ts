import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as DatePicker from '$lib/components/ui/date-picker';

	let day = $state<string | null>(null);
</${'script'}>

<DatePicker.Root aria-label="Appointment day" bind:value={day} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` says where the month shows. `popover`, under the field, is for a mouse; `sheet`, from the bottom of the screen, for a thumb on a phone, with days of 44px; `dialog`, in the middle of a dimmed page, for a phone or a dense screen. Left alone it is `auto`: the popover on every screen. Each opens on the chosen day, a day taken closes it, and the focus goes back to the calendar button. The month follows a finger drawn across the days.'
		},
		locale: {
			title: 'Locale',
			description:
				'Wrap the picker in a `LocaleProvider`: the order of the day, the month and the year follows it, and so does the calendar. The value stays `YYYY-MM-DD` in every one.'
		},
		limits: {
			title: 'Limits and unavailable days',
			description:
				'`minValue` and `maxValue` bound the month, and `isDateUnavailable` turns off days such as weekends. The calendar never lets one be picked, but a typed date is kept as typed and marked invalid, so the form can say why.'
		}
	},
	guidelines: [
		'Use the date picker for a single day that may be typed or picked: an appointment, a birth date, a due date. For a stretch of days, use the date range picker.',
		'Typing is often quicker than the calendar for a date far away, such as a birth date. Both stay available: do not make the field read-only to force the calendar.',
		'Use the `filled` variant in a form, `ghost` in a table cell and `underline` in a form drawn with lines.',
		'Match the `size` to the buttons beside it, so the row lines up.',
		'Put the rule that refuses a date in the form, and the error text in a `Field.Root`. The picker marks the date invalid; it does not correct it.'
	],
	accessibility: [
		'Each part of the date, the day, the month and the year, is a `role="spinbutton"` named in the language of the locale, in a group named by `aria-label` or by a `Field.Root`.',
		'Digits fill the focused part and move on by themselves. Up and Down step it, Left and Right move between the parts, Backspace clears it.',
		'The calendar button is named by `triggerLabel` and the month arrows by `previousLabel` and `nextLabel`, so each can be translated.',
		'In the calendar, the arrows move by day and by week. An unavailable day still takes the focus and is read as disabled, so the grid has no holes.',
		'When the calendar closes, the focus goes back to the button that opened it.'
	],
	api: [
		{
			part: 'DatePicker.Root',
			note: '`class` styles the box. The picker takes only these props: there is no passthrough of other attributes.',
			props: [
				{
					name: 'value',
					type: 'string | null',
					description:
						'The date, as `YYYY-MM-DD`, or `null` while the parts spell no date. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | null',
					description: 'The date at the start, when no `value` is bound.'
				},
				{
					name: 'onChange',
					type: '(value: string | null) => void',
					description: 'Runs when the date changes, by typing or in the calendar.'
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
					type: '(open: boolean, details: DatePickerOpenChangeDetails) => void',
					description:
						'Runs when the calendar opens or closes. `details.cancel()` keeps it as it was.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					default: 'true',
					description: 'Closes the calendar once a day is picked.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the date as refused, for a `Field.Root` with an error.'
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
					description: 'Shows the date and lets it be read, but not changed.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id of the hidden input that carries the date in a form.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of that hidden input.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the date, when there is no `Field.Root` to name it.'
				},
				{
					name: 'aria-labelledby',
					type: 'string',
					description: 'The id of the label that names it, as a `Field.Root` gives.'
				},
				{
					name: 'aria-describedby',
					type: 'string',
					description: 'The id of the hint or the error under it.'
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
						'The words of the button that closes the sheet, and the dialog with `closeOnSelect={false}`.'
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
					default: 'labels.chooseDate',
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
