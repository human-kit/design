import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as TagsInput from '$lib/components/ui/tags-input';

	let topics = $state(['FIV', 'Ovodonación']);
</${'script'}>

<TagsInput.Root aria-label="Topics" placeholder="Add a topic" bind:value={topics} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		variants: {
			title: 'Variants',
			description: 'The four looks of the text fields.'
		},
		sizes: {
			title: 'Sizes',
			description:
				'`sm`, `default` and `lg`, as tall as the other controls while the tags fit on one line.'
		},
		content: {
			title: 'Your own tags',
			description:
				'The `tag` snippet draws each one. `editable` changes a tag in place and `clearable` removes them all.'
		},
		invitations: {
			title: 'In a field, with rules',
			description:
				'`validate`, `normalize`, `max` and `delimiters` decide what becomes a tag. A rejected entry is told and stays in the input.'
		},
		states: {
			title: 'Invalid, read only and disabled',
			description: 'The same three states as any field.'
		}
	},
	guidelines: [
		'A tag comes in and leaves the same way, through a soft blur. The others slide to make room or close up, and the box grows with them. A text already in the list shakes its tag once.',
		'Use it for values the user makes up, such as labels or email addresses. When they can only be chosen from a list, use a combobox.',
		'`Enter` or a comma ends a tag, and a pasted list or column becomes one tag each.',
		'At one line it is as tall as an input of the same size, and it grows by a line when the tags wrap. Do not put it where its height must not change.',
		'Turn on `clearable` when the list gets long enough that removing it one by one is work.',
		'The placeholder shows only while there is no tag. Say what a tag is in the label, not only there.'
	],
	keyboard: [
		{ keys: '`Enter` or a delimiter', description: 'Add what is written as a tag.' },
		{ keys: '`ArrowLeft`', description: 'At the start of the text, move onto the tags.' },
		{ keys: '`Backspace` / `Delete`', description: 'Remove the marked tag.' },
		{ keys: '`Enter` / `F2`', description: 'With `editable`, edit the marked tag.' }
	],
	accessibility: [
		'The tags are a list with a name, and the focus stays in the text field.',
		'The arrow key at the start of the text moves onto the tags; `Backspace` or `Delete` removes the marked one, and with `editable`, `Enter` or `F2` edits it.',
		'Each tag added, changed, removed or not accepted is announced.',
		'The buttons on the tags are not tab stops, since the keys do the same.',
		'It has no visible label: name it with `aria-label`, or put it in a `Field.Root`, whose label names it through `aria-labelledby`.',
		'Without JavaScript the tags show and a form still sends them, but they cannot be changed.'
	],
	api: [
		{
			part: 'TagsInput.Root',
			note: 'Plus every attribute of a `<div>`. Its `id` goes on the outer element, and the text field gets that id plus `-input`.',
			props: [
				{ name: 'value', type: 'string[]', description: 'The tags. Bindable.' },
				{
					name: 'defaultValue',
					type: 'string[]',
					default: '[]',
					description:
						'The tags at the start, when you give no `value`. A form reset goes back to them.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description:
						'The box: grey, white with a hairline, none until used, or a line under the tags.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height at one line, the same as an input of that size.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The text in the field while there is no tag.'
				},
				{
					name: 'tag',
					type: 'Snippet<[{ value: string; index: number }]>',
					description: 'The content of a tag. The default is its text.'
				},
				{
					name: 'clearable',
					type: 'boolean',
					default: 'false',
					description: 'Adds a button that removes every tag and the typed text.'
				},
				{
					name: 'onChange',
					type: '(value: string[]) => void',
					description: 'Called when the list changes.'
				},
				{
					name: 'onReject',
					type: '(rejection: { tag, reason, message }) => void',
					description: 'Called for each text that did not become a tag.'
				},
				{
					name: 'hideRejection',
					type: 'boolean',
					default: 'false',
					description:
						'Hides the line that says why a text was not accepted, to show your own. It is still announced.'
				},
				{
					name: 'delimiters',
					type: 'string[]',
					default: "[',']",
					description: 'The texts that end a tag, besides `Enter`.'
				},
				{
					name: 'validate',
					type: 'RegExp | ((tag, tags) => boolean | string)',
					description: 'The check for each new tag. A string is the message for the user.'
				},
				{
					name: 'normalize',
					type: '(tag: string) => string',
					description: 'Changes each text before the checks. The default trims it.'
				},
				{ name: 'max', type: 'number', description: 'The largest number of tags.' },
				{
					name: 'allowDuplicates',
					type: 'boolean',
					default: 'false',
					description: 'Accepts a tag that is already in the list.'
				},
				{
					name: 'addOnBlur',
					type: 'boolean',
					default: 'false',
					description: 'Makes a tag of the typed text when the focus leaves the field.'
				},
				{
					name: 'editable',
					type: 'boolean',
					default: 'false',
					description: 'A tag can be edited, with a double click or with the keys.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off the field and its tags.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'The tags can be read, not changed: they lose their buttons.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'The form needs at least one tag.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as wrong: the ring turns red.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name the form sends each tag with.'
				},
				{
					name: 'clearLabel',
					type: 'string',
					default: 'labels.clearTags',
					description: 'The name of the clear button, read aloud.'
				}
			]
		}
	]
};
