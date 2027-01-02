import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as SearchField from '$lib/components/ui/search-field';

	let query = $state('');
</${'script'}>

<SearchField.Root aria-label="Search patients" placeholder="Name or ID" bind:value={query} />`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use it to narrow what is already on the screen, or to start a search. For a value the user picks from a list, use a combobox.',
		'Use the `filled` variant in a form, and `ghost` where a box would crowd the row.',
		'Use `ghost` at the head of a list or in a toolbar, where a box would weigh more than the list it filters.',
		'Use `underline` among other underline fields, and nowhere else.',
		'Keep the size of the fields and buttons beside it: `sm` beside small buttons, `default` beside the default ones.',
		'Say in the placeholder what the search matches, as "Name or ID". It is not the name of the field: that goes in `aria-label` or the label of a `Field.Root`.'
	],
	accessibility: [
		'The input is an `<input type="search">`, which has the `searchbox` role.',
		'It has no visible label: name it with `aria-label`, or put it in a `Field.Root`, whose label names it through `aria-labelledby`.',
		'`Escape` empties the text and keeps the key in the field. When the text is already empty, the key goes on, thus a dialog around the field can close.',
		'`Enter` calls `onSubmit` with the text.',
		'The cross is not a tab stop, since `Escape` does the same. A press on it keeps the focus in the input.',
		'`invalid` puts `aria-invalid` on the input. `disabled` takes it out of the tab order; `readonly` keeps it there.'
	],
	api: [
		{
			part: 'SearchField.Root',
			note: 'Plus every attribute of a `<div>`, which go on the box. Its `id` goes on the box too, and the input gets that id plus `-input`.',
			props: [
				{
					name: 'value',
					type: 'string',
					description: 'The search text. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string',
					description:
						'The text at the start, when you give no `value`. A form reset goes back to it.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description:
						'The box: grey, white with a hairline, none until used, or a line under the text.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height, the same as the button of that size.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The text in the empty input: what the search matches.'
				},
				{
					name: 'onChange',
					type: '(value: string) => void',
					description: 'Called when the text changes.'
				},
				{
					name: 'onSubmit',
					type: '(value: string) => void',
					description: 'Called with the text when the user presses `Enter`.'
				},
				{
					name: 'onClear',
					type: '() => void',
					description: 'Called after `Escape` or the cross empties the input.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off the input and the cross.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description:
						'The text cannot change: `Escape` and the cross do nothing, and the box goes.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'The form needs a value. The input gets the native `required`.'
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
					description: 'The name the form submits the text with.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the input, when there is no `Field.Root` around it.'
				},
				{
					name: 'aria-labelledby',
					type: 'string',
					description: 'The id of the element that names the input.'
				},
				{
					name: 'aria-describedby',
					type: 'string',
					description: 'The id of the element that describes the input, as an error message.'
				},
				{
					name: 'clearLabel',
					type: 'string',
					default: 'labels.clearSearch',
					description: 'The name of the clear button, read aloud.'
				}
			]
		}
	]
};
