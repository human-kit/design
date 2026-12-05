import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Checkbox from '$lib/components/ui/checkbox';
	import * as CheckboxGroup from '$lib/components/ui/checkbox-group';
	import * as Field from '$lib/components/ui/field';

	let tests = $state<string[]>([]);
</${'script'}>

<Field.Root label="Screening tests" group>
	{#snippet children(control)}
		<CheckboxGroup.Root {...control} bind:value={tests}>
			<Checkbox.Root value="hiv" label="HIV" />
			<Checkbox.Root value="hepatitis-b" label="Hepatitis B" />
		</CheckboxGroup.Root>
	{/snippet}
</Field.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'With its question',
			description:
				'The group is the boxes alone. Its question and a hint come from a `Field.Root` with `group`, which names the set and links the line under it.'
		},
		invalid: {
			title: 'Error',
			description:
				'`error` on the field takes the place of the hint and turns the question and every box red. The group does not count the ticks for you: set the error from the value, as here with "at least one".'
		}
	},
	guidelines: [
		'Use a checkbox group for several answers to one question. For one answer out of several, use a radio group.',
		'Wrap the group in a `Field.Root` with `group` for its question, a hint and an error, and spread `control` on it. The boxes keep labels of their own.',
		'Give each box a `value`: the group’s value is the list of the ticked ones.',
		'Use `horizontal` for a few short options, such as days of the week. Keep longer labels in a column.',
		'`required` on the field draws a mark after the question and enforces no count. Check the value, and show what is missing in the field’s `error`.'
	],
	accessibility: [
		'The boxes sit in a `role="group"`. Inside a `Field.Root` it is named by the question through `aria-labelledby`, and described by the hint or the error.',
		'Each box keeps its own tab stop and ticks with `Space`; the arrow keys do nothing. `orientation` changes the layout only.',
		'`invalid` sets `aria-invalid` on the group. The required mark is hidden from screen readers: say it in the question or the hint too.',
		'Outside a `Field.Root`, name the group with `aria-label` or `aria-labelledby`.',
		'`disabled` reaches every box, and their labels follow it.'
	],
	api: [
		{
			part: 'CheckboxGroup.Root',
			note: 'Plus every attribute of a `<div>`, set on the group. `class` goes on the group.',
			props: [
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Turns every box red. A `Field.Root` sets it from its `error`.'
				},
				{
					name: 'value',
					type: '(string | number)[]',
					description: 'The values of the ticked boxes. Bindable.'
				},
				{
					name: 'defaultValue',
					type: '(string | number)[]',
					description: 'The boxes ticked at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: (string | number)[]) => void',
					description: 'Called when the user ticks or clears a box.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The `name` of every box’s hidden input, for the form.'
				},
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description: 'A column of boxes, or a row that wraps.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Sets `required` on the boxes’ inputs. The mark is the `Field.Root`’s.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every box.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the choice and refuses changes.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id of the group. One is made when you give none.'
				}
			]
		}
	]
};
