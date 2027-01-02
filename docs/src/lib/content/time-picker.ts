import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as TimePicker from '$lib/components/ui/time-picker';

	let time = $state<string | null>(null);
</${'script'}>

<TimePicker.Root aria-label="Appointment time" bind:value={time} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` says where the wheels show. `popover`, under the field, is for a mouse; `sheet`, from the bottom of the screen, for a thumb on a phone, with taller rows; `dialog`, in the middle of a dimmed page, for a phone or a dense screen. Left alone it is `auto`: the popover on every screen. A wheel takes no single choice, so the sheet and the dialog stay until `Done`; a drag on a wheel turns it and never pulls the sheet down.'
		},
		field: {
			title: 'In a field, with limits',
			description:
				'Spread what a `Field.Root` hands over to name the picker and tie its hint and error to it. `minValue` and `maxValue` turn off the times outside the range on the wheels, and `minuteStep` steps the minutes.'
		}
	},
	guidelines: [
		'Use it for a time of day: an appointment, the start of a shift. For a length of time, such as minutes of a procedure, use a number field.',
		'The value is a string, `HH:mm` or `HH:mm:ss`, always in 24 hours. `hourCycle` changes only how it reads on the screen.',
		'Set `granularity` to what the answer needs: `hour` for a slot on the hour, `second` only when seconds matter.',
		'Give `minuteStep` when the agenda works in slots, 15 or 30: the wheels then offer only those minutes.',
		'Use `default` in a form, `ghost` in a dense row, `underline` where the surface is already a box. Match the size of the fields beside it.'
	],
	accessibility: [
		'The hours and the minutes are `role="spinbutton"` parts, each named and with its value read aloud. `Tab` or `ArrowLeft` and `ArrowRight` move between them, and digits type a value.',
		'`ArrowUp` and `ArrowDown` step the focused part, `PageUp` and `PageDown` by five on the minutes and the seconds, `Home` and `End` go to its first and last value. `Backspace` clears it.',
		'The clock button opens the wheels with `Enter` or `Space`; each wheel is a spinbutton the arrow keys turn, and `Escape` closes.',
		'Name it with `aria-label`, or put it in a `Field.Root`: the field label names the parts through `aria-labelledby`. `triggerLabel` and `panelLabel` name the button and the panel.',
		'With an `id` or a `name`, a hidden input carries the value, so a `<label for>` reaches the picker and a form submits it.'
	],
	api: [
		{
			part: 'TimePicker.Root',
			note: 'The picker builds its input, button and panel itself, so it takes no other attributes.',
			props: [
				{
					name: 'value',
					type: 'string | null',
					description: 'The time, `HH:mm` or `HH:mm:ss`, or `null` when empty. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | null',
					description: 'The time at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: string | null) => void',
					description: 'Called when the time changes.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description:
						'A grey box, a white one with a hairline, none until used, or one line under it.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height, the same as an input of that size.'
				},
				{
					name: 'granularity',
					type: "'hour' | 'minute' | 'second'",
					default: "'minute'",
					description: 'The smallest part to pick. `hour` gives values on the hour, `HH:00`.'
				},
				{
					name: 'hourCycle',
					type: '12 | 24',
					description: 'How the hours read. By default, as the locale writes them.'
				},
				{
					name: 'minValue',
					type: 'string',
					description: 'The earliest time allowed, `HH:mm`.'
				},
				{
					name: 'maxValue',
					type: 'string',
					description: 'The latest time allowed. A range over midnight is not supported.'
				},
				{
					name: 'hourStep',
					type: 'number',
					default: '1',
					description: 'The step of the hours, on the wheel and with the arrows.'
				},
				{
					name: 'minuteStep',
					type: 'number',
					default: '1',
					description: 'The step of the minutes.'
				},
				{
					name: 'secondStep',
					type: 'number',
					default: '1',
					description: 'The step of the seconds.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the time as wrong: a red ring and `aria-invalid`.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description:
						'Shows the time on a fainter box with no hover. It can be focused, not changed.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the picker off.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Says that a time is needed.'
				},
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the wheels are open. Bindable.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details) => void',
					description: 'Called when the wheels open or close. `details.cancel()` refuses it.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id of the hidden input, for a `<label for>`.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden input, for a form.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'Where the wheels show: `auto` and `popover` are the popover under the field, on a phone too; `sheet` is a sheet from the bottom of the screen and `dialog` a panel in the middle of it. Decided as it opens.'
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
					description: 'The words of the button that closes the sheet and the dialog.'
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
					default: 'labels.chooseTime',
					description: 'The name of the clock button, read aloud.'
				},
				{
					name: 'panelLabel',
					type: 'string',
					default: 'labels.time',
					description: 'The name of the panel of wheels, read aloud.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the box. Give it a width: it fills its container.'
				}
			]
		}
	]
};
