import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Checkbox from '$lib/components/ui/checkbox';

	let notify = $state(true);
</${'script'}>

<Checkbox.Root label="Send a copy to the patient" bind:checked={notify} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		indeterminate: {
			title: 'Indeterminate',
			description:
				'A box over a list says whether all, none or some of it is ticked: `indeterminate` draws a dash for "some". A press on it ticks the whole list.'
		},
		invalid: {
			title: 'Invalid',
			description:
				'`invalid` turns the box and the label red. Say what to do in `description` while it holds, and drop it once the box is ticked.'
		}
	},
	guidelines: [
		'Use a checkbox for a choice the user confirms later, with a form’s button. For a setting that applies at once, use a switch.',
		'Give the words in `label`, not beside the box: the label then presses the box too, and a long one wraps with the box on its first line.',
		'Write the label as what is true when the box is ticked: "Send a copy to the patient", not "Don’t send".',
		'Use `description` for a line that explains the choice, and for the error while the box is `invalid`.',
		'For several boxes that answer one question, put them in a checkbox group.'
	],
	accessibility: [
		'The box is a `role="checkbox"` with `aria-checked` set to `true`, `false` or `mixed`. `Space` ticks it.',
		'`label` is a `<label>` tied to the box, and `description` is tied to it with `aria-describedby`. Without a label, name the box with `aria-label`.',
		'The box is 16px, and the area that presses it is 24px, the target size of WCAG 2.5.8.',
		'`invalid` sets `aria-invalid`. `readonly` keeps the box in the tab order and refuses changes; `disabled` takes it out.',
		'A hidden native input carries `name`, `value` and `required`, so the box takes part in a form.'
	],
	api: [
		{
			part: 'Checkbox.Root',
			note: 'Plus every attribute of a `<span>`, set on the box. With a `label`, `class` goes on the row that holds the box and its words.',
			props: [
				{
					name: 'label',
					type: 'string',
					description: 'The words beside the box. Without them, give an `aria-label`.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A line under the label. It shows only with a label.'
				},
				{
					name: 'checked',
					type: 'boolean',
					description: 'Whether the box is ticked. Bindable.'
				},
				{
					name: 'defaultChecked',
					type: 'boolean',
					description: 'Ticked at the start, when you give no `checked`.'
				},
				{
					name: 'onCheckedChange',
					type: '(checked: boolean) => void',
					description: 'Called when the user ticks or clears the box.'
				},
				{
					name: 'controlledChecked',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the box writing back to `checked`: it only reports through `onCheckedChange`, so the parent can refuse a change.'
				},
				{
					name: 'indeterminate',
					type: 'boolean',
					description: 'Draws a dash, for "some". The next press ticks the box. Bindable.'
				},
				{
					name: 'defaultIndeterminate',
					type: 'boolean',
					description: 'Indeterminate at the start, when you give no `indeterminate`.'
				},
				{
					name: 'onIndeterminateChange',
					type: '(indeterminate: boolean) => void',
					description: 'Called when a press takes the box out of the indeterminate state.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'The value is wrong: the box and the label turn red.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the box off and takes it out of the tab order.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the state and refuses changes, and keeps the focus.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'The form needs the box ticked.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden input, for the form.'
				},
				{
					name: 'value',
					type: 'string',
					description: 'What the form sends when the box is ticked. In a group, the value it adds.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id the label points to. One is made when you give none.'
				},
				{
					name: 'element',
					type: 'HTMLSpanElement | null',
					description: 'The rendered box. Bindable.'
				}
			]
		}
	]
};
