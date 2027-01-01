import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Field from '$lib/components/ui/field';
	import * as PinInput from '$lib/components/ui/pin-input';

	let code = $state('');
</${'script'}>

<Field.Root label="Verification code">
	{#snippet children(control)}
		<PinInput.Root {...control} otp bind:value={code} />
	{/snippet}
</Field.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'In a field',
			description:
				"Spread the `Field.Root`'s control on it: the label names the group, and the line under it describes every cell. `otp` lets the phone offer the code of the last text message, and `split={3}` reads it in two runs."
		},
		complete: {
			title: 'Checking the code',
			description:
				'`onComplete` runs once, when the last cell takes its character: check the code there, without a submit button. Clear the error on the next change, in `onChange`.'
		}
	},
	guidelines: [
		'Use it for a short code of a fixed length that the person copies from somewhere else: a code sent by text or by email, a PIN.',
		'For a code of no set length, a password or a number that is typed rather than copied, use an `Input.Root`.',
		'Set `otp` for a code that arrives by text message: the phone fills every cell in one touch.',
		'Use `split` for six or more characters, at the place the message groups them.',
		'Use `mask` only for a secret the person chose, as a PIN. A one-time code is short-lived and better seen.',
		'Use `filled` in a form, and `underline` in a dense form where boxes would crowd.'
	],
	accessibility: [
		'The cells sit in a `role="group"`, named by a `Field.Root`\'s label or by `aria-label`. With `otp` and no name it is called "Verification code".',
		'Each cell is an `<input>` named "Digit 2 of 6", or "Character 2 of 6" when it takes letters.',
		'Typing moves to the next cell, `Backspace` deletes and steps back, the arrows and `Home` and `End` move between cells. A paste fills the cells from the one in focus.',
		'The value has no holes: the focus never lands past the first empty cell.',
		"`invalid` puts `aria-invalid` on each cell, and the `Field.Root`'s message is read with each of them.",
		'`disabled` takes the cells out of the tab order; `readonly` keeps them in it, and the value does not change.'
	],
	api: [
		{
			part: 'PinInput.Root',
			note: 'Plus every attribute of a `<div>`, on the group.',
			props: [
				{
					name: 'value',
					type: 'string',
					description: 'The characters typed, never longer than `length`. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string',
					description: 'The value at the start, when you give no `value`.'
				},
				{
					name: 'length',
					type: 'number',
					default: '6',
					description: 'How many cells there are.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description:
						'The look of a cell: a grey box, a white one with a hairline, none until used, or a line under it.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The size of the cells and their characters.'
				},
				{
					name: 'split',
					type: 'number',
					description: 'A dash after this many cells, to read the code in two runs.'
				},
				{
					name: 'type',
					type: "'numeric' | 'alphanumeric' | 'alphabetic'",
					default: "'numeric'",
					description:
						'Which characters the cells take. `numeric` also brings up the number keyboard on a phone.'
				},
				{
					name: 'pattern',
					type: 'RegExp',
					description: 'A test of your own for one character, in place of the one of `type`.'
				},
				{
					name: 'otp',
					type: 'boolean',
					default: 'false',
					description:
						'Marks it as a one-time code, which the phone offers to fill from a text message.'
				},
				{
					name: 'mask',
					type: 'boolean',
					default: 'false',
					description: 'Hides the characters, as a password field does.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The text of an empty cell.'
				},
				{
					name: 'onChange',
					type: '(value: string, details: PinInputChangeDetails) => void',
					description:
						'Called on each change, with its reason: `input`, `paste`, `delete`, `clear` or `form-reset`.'
				},
				{
					name: 'onComplete',
					type: '(value: string) => void',
					description: 'Called once, when the last cell takes a character.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops writing back to `value`: it reports through `onChange` only, so the parent can refuse a change.'
				},
				{
					name: 'blurOnComplete',
					type: 'boolean',
					default: 'false',
					description: 'Moves the focus off the last cell when the code is complete.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Turns the cells red and sets `aria-invalid` on each.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Sets `required` on each cell.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the cells in the tab order, but the value does not change.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the cells off and takes them out of the tab order.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden input that carries the whole code in a form.'
				},
				{
					name: 'form',
					type: 'string',
					description: 'The id of the form of the hidden input, when the group is outside it.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The group element. Bindable.'
				}
			]
		}
	]
};
