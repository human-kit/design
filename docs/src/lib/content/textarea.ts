import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Textarea from '$lib/components/ui/textarea';

	let notes = $state('');
</${'script'}>

<Textarea.Root aria-label="Notes" bind:value={notes} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		field: {
			title: 'In a field',
			description:
				'Inside a `Field.Root`, spread what the field hands over on the textarea. It gets its id, its label, the line under it and the error state, and turns red with the error.'
		}
	},
	guidelines: [
		'Use a textarea for text that can run to more than one line: a note, a reason, a message. For a name or a number, use an `Input.Root`.',
		'Use `filled` in a form, and `underline` where the surface around it already is a box.',
		'It starts at three lines, two when `sm`, and grows with what is typed up to twelve, then scrolls. Set `minRows` to how much you expect: one for a comment, more for a report.',
		'Say in the label or the hint what to write, not in the placeholder alone: the placeholder goes away once the reader types.',
		'Use `readonly` to show a text that cannot be changed: its box takes a faint grey and loses its hover, and it still takes the focus to be selected and copied.'
	],
	accessibility: [
		'It renders a native `<textarea>`, so every key works as the browser has it, `Enter` included.',
		'Name it with a `Field.Root`, a `<label for>`, or `aria-label` when there is no visible label.',
		'`invalid` sets `aria-invalid`; with a `Field.Root`, the error is tied to it through `aria-describedby`.',
		'`disabled` takes it out of the tab order. `readonly` keeps it in, and a screen reader says it cannot be edited.',
		'The box grows instead of scrolling, so the end of the text is not hidden behind a scrollbar until it passes `maxRows`.'
	],
	api: [
		{
			part: 'Textarea.Root',
			note: 'Plus every attribute of a native `<textarea>`.',
			props: [
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description:
						'A grey box, a white one with a hairline, none until used, or one line under the text.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The type, the corner and the inset, matching the fields of the same size.'
				},
				{
					name: 'value',
					type: 'string',
					description: 'The text. Bindable.'
				},
				{
					name: 'autoResize',
					type: 'boolean',
					default: 'true',
					description: 'Grows the box with the text, between `minRows` and `maxRows`.'
				},
				{
					name: 'minRows',
					type: 'number',
					default: '3',
					description: 'The height at rest, in lines. `sm` starts at two.'
				},
				{
					name: 'maxRows',
					type: 'number',
					default: '12',
					description: 'The tallest it grows, in lines. Past it the text scrolls.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as wrong: a red ring and `aria-invalid`.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description:
						'Shows the text in a box with a line and no fill. It can be focused and copied, not changed.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the field off and takes it out of the tab order.'
				},
				{
					name: 'element',
					type: 'HTMLTextAreaElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
