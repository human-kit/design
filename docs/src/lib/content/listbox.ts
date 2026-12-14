import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Listbox from '$lib/components/ui/listbox';

	let clinic = $state(['Córdoba']);
</${'script'}>

<Listbox.Root aria-label="Clinic" bind:value={clinic}>
	<Listbox.Item id="Buenos Aires">Buenos Aires</Listbox.Item>
	<Listbox.Item id="Córdoba">Córdoba</Listbox.Item>
	<Listbox.Item id="Rosario">Rosario</Listbox.Item>
</Listbox.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		multiple: {
			title: 'Several rows',
			description:
				'With `selectionMode="multiple"` each press adds or takes away a row, so a plain click never wipes the rest. Shift picks a range. A `disabled` row stays in view and cannot be chosen.'
		},
		items: {
			title: 'A long list',
			description:
				'Give the rows as `items` with a row snippet, and `virtualizer` draws only the ones near the viewport. Give the list a height, and `getItemKey`, so a Shift range reaches the rows that are not drawn.'
		}
	},
	guidelines: [
		'Use a listbox when the choices should stay in view: a short list in a panel, a filter beside a table. When they can hide until asked for, use a `Select.Root` or a `Combobox.Root`.',
		'Use `outline` where the list stands on the page, `ghost` inside a card or a panel that already frames it.',
		'Keep rows to one short line each. A row cut by an ellipsis hides what tells it apart.',
		'Turn on `typeahead` for a list longer than a screen, so a letter jumps to the rows that start with it.',
		'The value is always a set of ids, one or several. Read it with `bind:value`, or with `onChange` to refuse a change.'
	],
	accessibility: [
		'It renders `role="listbox"` with a `role="option"` per row, and `aria-multiselectable` in the multiple mode.',
		'The list is one tab stop. The arrow keys move through the rows, Home and End jump to the ends, and Space or Enter chooses the focused row.',
		'With several rows, Shift with an arrow, Home or End extends a range, and Ctrl or Cmd with A chooses all.',
		'It needs a name: `aria-label`, or `aria-labelledby` pointing at a visible heading.',
		'In a virtualized list the rows carry `aria-setsize` and `aria-posinset`, so a screen reader announces the real count, not the rows drawn.'
	],
	api: [
		{
			part: 'Listbox.Root',
			note: 'Plus every attribute of a `<div>`, but `role`.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description: 'A card of its own around the rows, a soft grey, or the rows bare.'
				},
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'One row, or several.'
				},
				{
					name: 'selectionBehavior',
					type: "'toggle' | 'replace'",
					default: "'replace' (single), 'toggle' (multiple)",
					description:
						'`toggle`: a press adds or takes away a row. `replace`: a press chooses that row alone.'
				},
				{
					name: 'value',
					type: 'Iterable<string | number>',
					description: 'The ids of the chosen rows. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'Iterable<string | number>',
					description: 'The rows chosen at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: Set<string | number>) => void',
					description: 'Called when the selection changes.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops writing back to `value`: the parent decides through `onChange`, and can refuse a change.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<string | number>',
					description: 'The ids of the rows that cannot be chosen.'
				},
				{
					name: 'typeahead',
					type: 'boolean',
					default: 'false',
					description: 'A typed letter moves the focus to the row whose text starts with it.'
				},
				{
					name: 'loop',
					type: 'boolean',
					default: 'false',
					description: 'The arrows go from the last row to the first, and back.'
				},
				{
					name: 'items',
					type: 'Iterable<T>',
					description: 'The rows as an array, drawn by a `children` snippet that receives one item.'
				},
				{
					name: 'getItemKey',
					type: '(item: T) => string | number',
					description: 'Reads the id of an item. Needed with `virtualizer`.'
				},
				{
					name: 'virtualizer',
					type: '{ rowHeight?: number; overscan?: number }',
					description:
						'Draws only the rows near the viewport. Works with `items` only, and the rows must share one height.'
				},
				{
					name: 'emptyPlaceholder',
					type: 'string | Snippet',
					description: 'What it shows while it has no rows.'
				},
				{
					name: 'header',
					type: 'Snippet',
					description: 'Rows above the items, such as a "Create …" action.'
				},
				{
					name: 'children',
					type: 'Snippet | Snippet<[T]>',
					description: 'The rows, or with `items` the snippet that draws one.'
				},
				{
					name: 'element',
					type: 'HTMLElement',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Listbox.Item',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'id',
					type: 'string | number',
					description: 'What the row stands for in the value. Required.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'The row stays in view and cannot be chosen.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the typeahead matches, when the content is not plain text.'
				}
			]
		}
	]
};
