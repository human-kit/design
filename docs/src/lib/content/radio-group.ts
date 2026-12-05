import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Field from '$lib/components/ui/field';
	import * as RadioGroup from '$lib/components/ui/radio-group';

	let shift = $state('morning');
</${'script'}>

<Field.Root label="Shift" group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} bind:value={shift}>
			<RadioGroup.Item value="morning" label="Morning" />
			<RadioGroup.Item value="afternoon" label="Afternoon" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'With its question',
			description:
				'The group is the options alone. Its question comes from a `Field.Root` with `group`, which names the set; an option keeps a line of detail in its own `description`.'
		},
		invalid: {
			title: 'Invalid',
			description:
				'`error` on the field turns the question and every circle red, and takes the place of the hint. Clear it as soon as there is an answer.'
		},
		disabled: {
			title: 'Disabled options',
			description:
				"`disabled` on an item turns that option off alone; the arrows then skip it. Say why in the field's `description`, so the reader does not wonder."
		}
	},
	guidelines: [
		'Use it for one answer out of two to six options that the reader should see side by side.',
		'For more options, or ones that need no comparing, use a `Select.Root`. For a setting that turns on or off, a `Switch.Root` or a `Checkbox.Root`.',
		"Ask the question in a `Field.Root` with `group` around the group, and keep each option's label short; a line of detail goes in its `description`.",
		'Use `horizontal` for two or three short options, as Yes and No. Longer labels read better one under the other.',
		'Choose a sensible answer up front when there is one. Leave it empty, with `required`, when the answer must be a decision.'
	],
	accessibility: [
		'The group is a `role="radiogroup"`, named by the field’s question through `aria-labelledby` (or by an `aria-label` alone); each option is a `role="radio"` named by its own.',
		'Tab enters the group on the chosen option and leaves it in one step. The arrows move the choice, and `Home` and `End` go to the first and the last option.',
		'A hidden input carries each option, so the group takes part in a native form with `name`, and `required` blocks the submit.',
		'The field’s hint, or its error while there is one, is read with the group through `aria-describedby`; `invalid` sets `aria-invalid`.',
		'The circle is 16px, but the area that takes a press is 24px, and the label takes it too.',
		'`readonly` keeps the options in the tab order and the answer readable; `disabled` takes them out.'
	],
	api: [
		{
			part: 'RadioGroup.Root',
			note: 'Plus every attribute of a `<div>`, on the group.',
			props: [
				{
					name: 'value',
					type: 'string | null',
					description: 'The value of the chosen option. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | null',
					description: 'The choice at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: string) => void',
					description: 'Called when an option is chosen.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Turns every circle red. A `Field.Root` sets it from its `error`.'
				},
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description: 'One option under the other, or side by side.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description:
						'Sets `aria-required` and blocks a native submit with no answer. The mark is the `Field.Root`’s.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the answer and refuses a change.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns every option off.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The `name` of the hidden inputs, for a native form.'
				},
				{
					name: 'form',
					type: 'string',
					description: 'The id of the form of the hidden inputs, when the group is outside it.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the group.'
				}
			]
		},
		{
			part: 'RadioGroup.Item',
			note: 'Plus the attributes of a `<span>`, on the circle.',
			props: [
				{
					name: 'value',
					type: 'string',
					description: 'The value this option gives the group. Unique within it.'
				},
				{
					name: 'label',
					type: 'string',
					description:
						'The words beside the circle. Without them, name the option with `aria-label`.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A line under the label.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns this option off alone.'
				},
				{
					name: 'id',
					type: 'string',
					description:
						'The id of the hidden input, which the label points at. One is made up when none is given.'
				},
				{
					name: 'element',
					type: 'HTMLSpanElement | null',
					description: 'The circle. Bindable.'
				}
			]
		}
	]
};
