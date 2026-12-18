import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as NumberField from '$lib/components/ui/number-field';

	let cycles = $state<number | null>(3);
</${'script'}>

<NumberField.Root aria-label="Cycles" bind:value={cycles} min={0} max={12} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'In a field',
			description:
				"Spread a `Field.Root`'s `control` on it, as on an input: the label names it, the hint is read with it, and `min` and `max` keep it in range."
		},
		quantity: {
			title: 'Quantity',
			description:
				'`layout="split"` puts the minus at the start, the plus at the end and the number centred between them, as a quantity is picked in a cart or an order. Every variant and size takes it.'
		},
		format: {
			title: 'Currency and percent',
			description:
				'`formatOptions` takes the options of `Intl.NumberFormat`. The format only draws the number: the value stays `350000`, and a percent stays `10` for 10 %, not `0.1`.'
		}
	},
	guidelines: [
		'Use it for a count or a quantity that is stepped: embryos, cycles, doses. For a code that only looks like a number, a document or a phone, use an `Input.Root`.',
		'Set `min` and `max` whenever the number has a range. A value typed past them is brought back to the edge when the field is left.',
		'Turn off `steppers` where the number is mostly typed and large, a price or an amount, and the buttons would only step it by one.',
		'Use `layout="split"` for a small quantity picked by pressing, in a cart, an order or a booking. Keep `start` in a form or a column of numbers, where the units line up at the end.',
		'Use the same variant and size as the inputs beside it: the two families share their boxes, so a form lines up.',
		"Write the unit in `formatOptions` (`style: 'percent'`, `style: 'unit'`) rather than in the label, so it stays next to the number."
	],
	accessibility: [
		'The input is a `role="spinbutton"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and `aria-valuetext` with the formatted number.',
		'Up and Down step it, Shift with them by `largeStep`, Ctrl or Cmd by `smallStep`. Page Up and Page Down step by `largeStep`, Home and End jump to `min` and `max`.',
		'The minus and the plus take no tab stop, since the arrows do the same. They are named "Decrement" and "Increment" in the locale, or by `decrementAriaLabel` and `incrementAriaLabel`.',
		'It needs a name: a `<label for>` with the same `id`, a `Field.Root`, or `aria-label`.',
		'A value that cannot be read, or one out of range, marks the input invalid, so a form does not submit it.'
	],
	api: [
		{
			part: 'NumberField.Root',
			note: 'Plus every attribute of a `<div>`, on the root. `class` goes on the box.',
			props: [
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'default'",
					description: "The box around the number, the same as the input's."
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height. The number keeps the body size at `lg`.'
				},
				{
					name: 'layout',
					type: "'start' | 'split'",
					default: "'start'",
					description:
						'Where the minus and the plus go: both at the start with the number at the end, or the minus at the start, the number centred and the plus at the end.'
				},
				{
					name: 'value',
					type: 'number | null',
					description: 'The number, `null` while empty. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'number | null',
					default: 'null',
					description: 'The number at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: number | null) => void',
					description: 'Called when the number changes.'
				},
				{ name: 'min', type: 'number', description: 'The smallest number it takes.' },
				{ name: 'max', type: 'number', description: 'The largest number it takes.' },
				{
					name: 'step',
					type: "number | 'any'",
					default: '1',
					description: 'How much a press of a stepper or an arrow adds.'
				},
				{
					name: 'smallStep',
					type: 'number',
					default: '0.1',
					description: 'The step with Ctrl or Cmd held.'
				},
				{
					name: 'largeStep',
					type: 'number',
					default: '10',
					description: 'The step with Shift held, and with Page Up and Page Down.'
				},
				{
					name: 'formatOptions',
					type: 'Intl.NumberFormatOptions',
					description: 'How the number is drawn: decimals, currency, percent, unit.'
				},
				{
					name: 'steppers',
					type: 'boolean',
					default: 'true',
					description: 'The minus and the plus. Leave them out where the number is mostly typed.'
				},
				{
					name: 'snapOnStep',
					type: 'boolean',
					default: 'false',
					description: 'Rounds a stepped number to a multiple of `step`.'
				},
				{
					name: 'allowOutOfRange',
					type: 'boolean',
					default: 'false',
					description:
						'Takes a number past `min` or `max` as it is, instead of bringing it back to the edge.'
				},
				{
					name: 'allowWheelScrub',
					type: 'boolean',
					default: 'false',
					description:
						'The mouse wheel steps the number while the field has the focus and the pointer is on it.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the number as wrong: a red ring and `aria-invalid`.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'The field has to be filled.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description:
						'Shows the number in a grey box, without steppers. It can be focused, not changed.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the field off.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'Submits the raw number in a form, through a hidden input.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'Goes on the input, so a `<label for>` or a `Field.Root` names it.'
				},
				{ name: 'placeholder', type: 'string', description: 'The text while empty.' },
				{
					name: 'incrementAriaLabel',
					type: 'string',
					description: 'The name of the plus. Localized by default.'
				},
				{
					name: 'decrementAriaLabel',
					type: 'string',
					description: 'The name of the minus. Localized by default.'
				}
			]
		}
	]
};
