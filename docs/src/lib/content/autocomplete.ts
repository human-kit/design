import type { ComponentDoc } from './types';
import { fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Autocomplete from '$lib/components/ui/autocomplete';

	let value = $state(new Set<string | number>());
</${'script'}>

<Autocomplete.Root>
	<Autocomplete.Input aria-label="Search tests" placeholder="Search tests…" />
	<Autocomplete.List aria-label="Tests" {value} onChange={(next) => (value = next)}>
		<Autocomplete.Item id="ferritin">Ferritin</Autocomplete.Item>
		<Autocomplete.Item id="vitamin-d">Vitamin D</Autocomplete.Item>
		<Autocomplete.Empty>No tests match</Autocomplete.Empty>
	</Autocomplete.List>
</Autocomplete.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'Wrap the list in `Autocomplete.Content` to open it from a button of yours, with the search at its head. `popover`, under the button, is for a mouse; `sheet`, from the bottom of the screen, for a thumb on a phone; `dialog`, in the middle of a dimmed page, for a phone or a dense screen. Left alone it is `auto`: a sheet on a phone, a popover elsewhere. A choice of one closes it; of several, it stays until `Done`.'
		},
		remote: {
			title: 'Filtered by a server',
			description:
				'With `filter={null}` the list stops filtering on its own and shows every row it is given. Bind `inputValue` and fetch the rows that match it.'
		},
		virtualized: {
			title: 'A long list',
			description:
				"For thousands of rows, give the array as `items` on the root, a snippet that draws one row, and `virtualizer` on the list: the root filters the array itself and the list draws only the rows near its viewport. Rows are one height, the `rowHeight` it is told: 24px, 36 on a touch device, thus read it once the page mounts with `densityHeight('--row-height', 24)` from the density lib. Put the empty text in the `empty` snippet, since the row snippet has no place for it."
		}
	},
	guidelines: [
		'Use an autocomplete where the list is always in sight, in a side panel, a card or a popover of your own. For a field that opens a list, use a combobox.',
		'It has no card of its own: put it inside the box that holds it.',
		'Keep the default local filter for a list the page already has, up to a few hundred rows. Pass `filter={null}` when a server does the search.',
		'Use `selectionMode="multiple"` on the list to pick several rows; each press then adds or takes away one.',
		'Always add an `Autocomplete.Empty` that says what found nothing: "No tests match", not "No results".'
	],
	accessibility: [
		'The input is a `searchbox` and the list a `listbox` of `option`s. The focus stays in the input: the arrows move a highlight through the rows, read through `aria-activedescendant`.',
		'`ArrowDown` and `ArrowUp` move the highlight, `PageDown` and `PageUp` move it a page, `Enter` picks the highlighted row and `Escape` clears the search.',
		'A hidden live region says how many rows the search left, each time the search changes.',
		'Name the input and the list, with `aria-label` or `aria-labelledby`: a placeholder is not a name.',
		'A press anywhere on the search row lands in the input, not only on its text.'
	],
	api: [
		{
			part: 'Autocomplete.Root',
			note: 'It takes these props alone: put attributes on the input or the list.',
			props: [
				{
					name: 'inputValue',
					type: 'string',
					description: 'The search text. Bindable.'
				},
				{
					name: 'defaultInputValue',
					type: 'string',
					description: 'The search text at the start, when you give no `inputValue`.'
				},
				{
					name: 'onInputChange',
					type: '(value: string) => void',
					description: 'Called when the search text changes.'
				},
				{
					name: 'filter',
					type: '((textValue: string, inputValue: string) => boolean) | null',
					description:
						'Which rows the search keeps. By default, the rows that contain the text, in any case. `null` keeps every row.'
				},
				{
					name: 'autoHighlight',
					type: 'boolean',
					default: 'true',
					description: 'Highlights the first row that matches each time the search changes.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off the search and the rows.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the list and the choice, and refuses changes.'
				},
				{
					name: 'id',
					type: 'string',
					description:
						'The base of the ARIA ids inside. Give a stable one when the page is drawn on a server.'
				}
			]
		},
		{
			part: 'Autocomplete.Content',
			note: 'For a list behind a button. It draws its own search box: give the list and the empty text alone.',
			props: [
				{
					name: 'trigger',
					type: 'Snippet<[props]>',
					description: 'The button that opens it: spread the props on it.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'Where it shows: `auto` is a sheet on a phone and a popover under the button elsewhere; the others force one. Decided as it opens.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					description: 'Whether it shows. Bindable.'
				},
				{
					name: 'title',
					type: 'string',
					default: 'labels.options',
					description: 'The name of the panel and of its search box.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The words in the empty search box.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: 'labels.done',
					description: 'The words of the button that closes the sheet, and a dialog of several.'
				},
				{
					name: 'searchVariant',
					type: "'filled' | 'outline' | 'ghost' | 'underline'",
					default: "'filled'",
					description: 'The look of the search box, in the popover, the sheet and the dialog.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'The class of the popover, as a width of its own.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description: 'The class of the sheet.'
				},
				{
					name: 'dialogClass',
					type: 'string',
					description: 'The class of the dialog.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind the sheet and the dialog: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				}
			]
		},
		{
			part: 'Autocomplete.Input',
			note: 'Plus every attribute of an `<input>`, such as `placeholder`.',
			props: [
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description: 'The look of the search box, as a field’s.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the search, when no visible label gives one.'
				},
				{
					name: 'aria-labelledby',
					type: 'string',
					description: 'The id of the element that names the search.'
				},
				{
					name: 'aria-describedby',
					type: 'string',
					description: 'The id of the element that describes the search, such as a hint.'
				}
			]
		},
		{
			part: 'Autocomplete.List',
			note: 'Plus every attribute of a `<div>`. The choice lives here, not on the root.',
			props: [
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'Whether one row can be chosen, or several.'
				},
				{
					name: 'selectionBehavior',
					type: "'replace' | 'toggle'",
					default: "'replace', 'toggle' for multiple",
					description:
						'What a press on a row does: replace the choice with it, or add it and take it away.'
				},
				{
					name: 'value',
					type: 'Iterable<string | number>',
					description: 'The ids of the chosen rows.'
				},
				{
					name: 'defaultValue',
					type: 'Iterable<string | number>',
					description: 'The rows chosen at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: Set<string | number>) => void',
					description: 'Called with the chosen ids when the user picks a row.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the list keeping a choice of its own: it only reports through `onChange`.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<string | number>',
					description: 'The ids of the rows that cannot be picked.'
				},
				{
					name: 'items',
					type: 'Iterable<T>',
					description: 'The rows as an array. `children` then gets one item at a time.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the list.'
				}
			]
		},
		{
			part: 'Autocomplete.Item',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'id',
					type: 'string | number',
					description: 'Required. The id of the row, the one the choice holds.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the search compares. Without it, the text of the row.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Shows the row and keeps it from being picked.'
				}
			]
		},
		{
			part: 'Autocomplete.Empty',
			note: 'Plus every attribute of a `<div>`. It shows only while the search leaves no row.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					default: 'labels.noResults',
					description: 'What the row says.'
				}
			]
		}
	]
};
