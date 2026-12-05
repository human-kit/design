import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Field from '$lib/components/ui/field';
	import * as Input from '$lib/components/ui/input';

	let supplier = $state('');
</${'script'}>

<Field.Root label="Supplier" description="The legal name, as on the invoice.">
	{#snippet children(control)}
		<Input.Root {...control} bind:value={supplier} />
	{/snippet}
</Field.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		invalid: {
			title: 'Invalid',
			description:
				'Give `error` the message while the value is wrong, and nothing once it is right. The message takes the place of the hint, so the form does not jump, and the label and the control turn red with it.'
		},
		horizontal: {
			title: 'Horizontal',
			description:
				'`orientation="horizontal"` puts the label in a column beside the control, on its first line, with the hint under the control. The column is as wide as the label. In a form, set `--field-label-width` once so every label lines up.'
		},
		parts: {
			title: 'The parts by hand',
			description:
				'For a layout `Field.Root` does not draw, such as a count on the label’s line, use `Field.Label`, `Field.Description` and `Field.Error` on their own. The ids are then yours to wire: `for` on the label, `aria-describedby` on the control.'
		}
	},
	guidelines: [
		'Wrap every control of a form in a `Field.Root`, rather than a loose `<label>`: it wires the ids, so the label names the control and the hint is read with it.',
		'Around a `CheckboxGroup.Root` or a `RadioGroup.Root`, add `group`: the label is the question of the set, and the error turns every option red.',
		'Spread `control` on the control, `<Input.Root {...control} />`. It carries the id, `invalid`, `required`, `disabled` and the ARIA links in one go.',
		'Use `description` for what the field takes, before it goes wrong: a format, a limit, where to find the value.',
		'Say in `error` what to do, not only what failed: "The tax ID needs 9 digits", not "Invalid".',
		'Mark the fields that have to be filled with `required`, not the optional ones. If most fields are optional, mark the few that are not.'
	],
	accessibility: [
		"The label is a native `<label>` whose `for` is the control's id, so a click on it focuses the control.",
		'A control that is not an `<input>`, such as the trigger of a select, is named through `aria-labelledby`, which `control` also carries.',
		'The hint or the error is linked with `aria-describedby`, so a screen reader reads it after the name.',
		'The error is a `role="alert"`: it is announced the moment it appears, without moving the focus.',
		'The required mark is drawn only. The control says it to assistive technology with `aria-required`.'
	],
	api: [
		{
			part: 'Field.Root',
			note: 'It renders a `<div>` around the label, the control and the line under it. It takes no other attributes.',
			props: [
				{ name: 'label', type: 'string', description: 'The name over the control.' },
				{
					name: 'description',
					type: 'string',
					description: 'A hint under the control. An error takes its place while there is one.'
				},
				{
					name: 'error',
					type: 'string',
					description: 'What is wrong with the value. Turns the label and the control red.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Marks the label and passes `required` to the control.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Fades the label and passes `disabled` to the control.'
				},
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description:
						'The label over the control, or in a column beside it, as wide as the label, or `--field-label-width`.'
				},
				{
					name: 'group',
					type: 'boolean',
					default: 'false',
					description:
						'The control is a set, a checkbox or a radio group: the label names it through `aria-labelledby` instead of pointing at one input.'
				},
				{
					name: 'id',
					type: 'string',
					description: "The control's id. One is made up when none is given."
				},
				{ name: 'class', type: 'string', description: 'Classes for the wrapping `<div>`.' },
				{
					name: 'children',
					type: 'Snippet<[FieldControlProps]>',
					description:
						'The control. It receives `id`, `invalid`, `required`, `disabled`, `aria-labelledby` and `aria-describedby`, to spread on it.'
				}
			]
		},
		{
			part: 'Field.Label',
			note: 'Plus every attribute of a native `<label>`.',
			props: [
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Red with the control while what it holds is wrong.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Faded with the control while it is disabled.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Ends the name with the mark of a field that has to be filled.'
				}
			]
		},
		{
			part: 'Field.Description',
			note: "A `<p>` that takes every attribute of a paragraph. Give its id to the control's `aria-describedby`.",
			props: [{ name: 'children', type: 'Snippet', description: 'The hint.' }]
		},
		{
			part: 'Field.Error',
			note: 'A `<p role="alert">` that takes every attribute of a paragraph. Give its id to the control\'s `aria-describedby`.',
			props: [{ name: 'children', type: 'Snippet', description: 'What is wrong, and what to do.' }]
		}
	]
};
