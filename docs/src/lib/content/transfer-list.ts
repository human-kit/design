import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as TransferList from '$lib/components/ui/transfer-list';

	const columns = [
		{ id: 'name', label: 'Patient name' },
		{ id: 'doctor', label: 'Doctor' },
		{ id: 'clinic', label: 'Clinic' }
	];

	let shown = $state(['name']);
</${'script'}>

<TransferList.Root aria-label="Table columns" items={columns} bind:value={shown} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		field: {
			title: 'Behind a field',
			description:
				'A trigger drawn as a select opens the lists in a dialog, a sheet on a phone. The value moves as the rows do, so "Done" and Escape both only close.'
		},
		virtualized: {
			title: 'A long list',
			description:
				'With thousands of rows, set `virtualizer={{ rowHeight }}`, the height of a row read once the page mounts with `densityHeight(\'--row-height\', 24)` (24px, 36 on a touch device): both lists draw only the rows near their viewport. The search, Shift ranges and "move all" still reach the rows that are not drawn, since they work on the array.'
		}
	},
	guidelines: [
		'Use a transfer list to choose several items out of a long list and see both sides at once: the columns of a table, the members of a team.',
		'For a few options, checkboxes are faster. For a choice the reader makes by typing, a multiple `Combobox.Root` takes less room.',
		'Name both lists for what they mean, "Hidden" and "Shown", not "Left" and "Right".',
		'Turn on `reorder` when the order of the right list is part of the answer, such as the order of columns.',
		'Keep `searchable` on for lists longer than a screen. With a search on, the "move all" buttons move only the rows found.',
		'The value is the keys of the right list, in order. Give `getKey` when the items have no `id`, and `getLabel` when their text is not in `label` or `name`.'
	],
	accessibility: [
		'Each list is a `role="listbox"` with several choices, named by its label. With an `aria-label` on the root, the whole is a `role="group"`.',
		'Each list is one tab stop. The arrow keys move through the rows, `Space` or `Enter` chooses one or lets it go, `Shift` with an arrow chooses a range.',
		'`Ctrl` or `Cmd` with `Enter` sends the chosen rows to the other list; a double click sends one row.',
		'The move buttons stay in the tab order when they have nothing to do, with `aria-disabled`, so the keyboard always finds them. Each is named by where the rows go: "Move selected to Shown".',
		'Each move is announced in a polite live region.'
	],
	api: [
		{
			part: 'TransferList.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'items',
					type: 'T[]',
					description: 'Every item, in the order of the left list. Required.'
				},
				{
					name: 'value',
					type: '(string | number)[]',
					description: 'The keys of the items in the right list, in their order. Bindable.'
				},
				{
					name: 'defaultValue',
					type: '(string | number)[]',
					description: 'The keys in the right list at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value, details) => void',
					description: 'Called after a move, with the new value and the items that moved.'
				},
				{
					name: 'getKey',
					type: '(item: T) => string | number',
					default: 'item.id',
					description: 'The identity of an item.'
				},
				{
					name: 'getLabel',
					type: '(item: T) => string',
					default: 'item.label ?? item.name',
					description: 'The text of a row, also what the search reads.'
				},
				{
					name: 'row',
					type: 'Snippet<[T]>',
					description: 'Draws a row yourself, in place of its text.'
				},
				{
					name: 'sourceLabel',
					type: 'string',
					default: 'labels.available',
					description: 'The name over the left list.'
				},
				{
					name: 'targetLabel',
					type: 'string',
					default: 'labels.selected',
					description: 'The name over the right list.'
				},
				{
					name: 'searchable',
					type: 'boolean',
					default: 'true',
					description: 'A search field at the head of each list. Case and accents are ignored.'
				},
				{
					name: 'reorder',
					type: 'boolean',
					default: 'false',
					description: 'Buttons to move the chosen rows of the right list up and down.'
				},
				{
					name: 'emptyText',
					type: 'string',
					default: 'labels.nothingHere',
					description: 'What an empty list says.'
				},
				{
					name: 'noMatchText',
					type: 'string',
					default: 'labels.noMatches',
					description: 'What a search that finds nothing says.'
				},
				{
					name: 'virtualizer',
					type: '{ rowHeight?: number; overscan?: number }',
					description:
						'Draws only the rows near the viewport, in both lists. `rowHeight` is the height of a row, 24 or 36 on a touch device; without it the first row is measured.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<string | number>',
					description: 'The keys of the items that stay where they are.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden inputs that carry the value, so a form submits it.'
				},
				{
					name: 'moveShortcut',
					type: 'boolean',
					default: 'true',
					description: 'Lets `Ctrl` or `Cmd` with `Enter` move the chosen rows across.'
				}
			]
		}
	]
};
