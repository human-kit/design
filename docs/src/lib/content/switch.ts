import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Switch from '$lib/components/ui/switch';

	let reminders = $state(true);
</${'script'}>

<Switch.Root label="Remind the patient by email" bind:checked={reminders} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		disabled: {
			title: 'Disabled',
			description:
				'A disabled switch fades with its label and leaves the tab order. Say in the `description` why it cannot change, as when the company sets it.'
		}
	},
	guidelines: [
		'Use a switch for a setting that takes effect at once, as soon as it flips. For a choice that waits for a Save button, use a checkbox.',
		'Name the setting in `label`, not the action: "Email reminders", not "Turn on email reminders".',
		'Add a `description` when the effect is not plain from the name, as who sees the change.',
		'Use `sm` in a dense panel of settings, `default` in a form, and `lg` in a toolbar beside default buttons.',
		'Use `readonly` to show a setting the user may see but not change; `disabled` when it does not apply right now.'
	],
	accessibility: [
		'It is a `role="switch"` with `aria-checked`. `Space` flips it.',
		'The thumb can also be dragged or thrown, with a finger or the mouse. It changes the value once, when it is let go.',
		'`label` renders a `<label>` tied to the switch, so a click on the words flips it too. Without one, name it with `aria-label`.',
		'`description` describes the switch through `aria-describedby`.',
		'`disabled` takes it out of the tab order. `readonly` keeps it there but stops the change.',
		'`invalid` puts `aria-invalid` on it, and the rail gets a red ring.'
	],
	api: [
		{
			part: 'Switch.Root',
			note: 'Plus every attribute of a `<span>`, which goes on the switch itself. A `class` goes on the row of switch and label when there is a `label`.',
			props: [
				{
					name: 'checked',
					type: 'boolean',
					description: 'On or off. Bindable.'
				},
				{
					name: 'defaultChecked',
					type: 'boolean',
					description: 'The state at the start, when you give no `checked`.'
				},
				{
					name: 'onCheckedChange',
					type: '(checked: boolean) => void',
					description: 'Called when the user flips it.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The height of the rail: 16, 20 or 24px.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The words beside the switch. Without them, give `aria-label`.'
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
					description: 'Turns it off and takes it out of the tab order.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					description: 'Keeps it focusable, but the state does not change.'
				},
				{
					name: 'required',
					type: 'boolean',
					description: 'The form needs it on.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'The value is wrong: the rail gets a red ring.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name the form submits while it is on.'
				},
				{
					name: 'value',
					type: 'string',
					description: 'The value the form submits while it is on.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'The id of its hidden input, for a `<label for>` of your own.'
				},
				{
					name: 'element',
					type: 'HTMLSpanElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
