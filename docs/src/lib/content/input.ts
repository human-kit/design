import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Input from '$lib/components/ui/input';

	let email = $state('');
</${'script'}>

<label for="email">Email</label>
<Input.Root id="email" type="email" bind:value={email} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		invalid: {
			title: 'Invalid',
			description:
				'`invalid` turns the ring red and sets `aria-invalid`. Link the message with `aria-describedby`, or put the input in a `Field.Root`, which does both from its `error`.'
		}
	},
	guidelines: [
		'Use `filled`, the look of a field that says none, in a form, on the page or on a card: a grey box with no edge. `default` is its old name and still works.',
		'Use `outline` where a field stands on grey or needs an edge: a white box with a hairline, as an outline button.',
		'Use `ghost` for a value edited in place, in a row that would jump if a box came and went around it.',
		'Use `underline` on a surface that is already a box, where a boxed field would draw a frame inside a frame.',
		'Use `sm` in a toolbar or a dense row, and `lg` for the one field a screen is about, such as its search. Match the size of the buttons beside it.',
		'Put it in a `Field.Root` in a form: the label, the hint and the error come wired to it.'
	],
	accessibility: [
		"It renders a native `<input>`, so every `type` and the browser's own behaviour come with it.",
		'It needs a name: a `<label for>`, a `Field.Root`, or `aria-label` when there is no visible label.',
		'`invalid`, `required` and `readonly` set `aria-invalid`, `aria-required` and `aria-readonly` with the native attributes.',
		'The focus ring shows on any focus, not only from the keyboard: the caret lands in the field either way.',
		'A read-only field keeps its value in full ink on a fainter box, with no hover, and stays in the tab order, so it can still be read and copied. `disabled` fades it and takes it out.'
	],
	api: [
		{
			part: 'Input.Root',
			note: 'Plus every attribute of a native `<input>`.',
			props: [
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description: 'The box around the value, or none.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height and the type, matching the buttons of the same size.'
				},
				{
					name: 'value',
					type: "HTMLInputAttributes['value']",
					description: 'The value, a string, or a number for a `type="number"`. Bindable.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as wrong: a red ring and `aria-invalid`.'
				},
				{
					name: 'readonly',
					type: 'boolean | null',
					description:
						'Shows the value in a box with a line and no fill. It can be focused and copied, not changed.'
				},
				{
					name: 'required',
					type: 'boolean | null',
					description: 'The native `required`, with `aria-required`.'
				},
				{
					name: 'disabled',
					type: 'boolean | null',
					description: 'Turns the field off and takes it out of the tab order.'
				},
				{
					name: 'element',
					type: 'HTMLInputElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
