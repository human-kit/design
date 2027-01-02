import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Combobox from '$lib/components/ui/combobox';

	let doctor = $state<string | number | null | (string | number)[]>(null);
</${'script'}>

<Combobox.Root aria-label="Doctor" placeholder="Search a doctor" bind:value={doctor}>
	<Combobox.Item id="fernandez">Dr. Lucía Fernández</Combobox.Item>
	<Combobox.Item id="sosa">Dr. Martín Sosa</Combobox.Item>
</Combobox.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` says where the rows show. `popover`, under the field, is for a mouse: the text is typed in the field itself. `sheet`, from the bottom of the screen, is for a thumb on a phone, and `dialog`, over a dimmed page, for a phone or a dense screen when the choice deserves the whole attention; both have a search box of their own at the top, and they stay put above the on-screen keyboard. Left alone it is `auto`: the popover on every screen, where the field stays in view. With one value a choice closes it; with several it stays open until Done.'
		},
		multiple: {
			title: 'Several values',
			description:
				'`selectionMode="multiple"` shows each chosen value as a chip that can be removed. The list stays open to choose more, and the box grows by a line when the chips wrap.'
		},
		people: {
			title: 'Your own chips and rows',
			description:
				'The `tag` snippet draws a chip. A row can show more than its name: `textValue` says which part is the name.'
		},
		create: {
			title: 'Add what is missing',
			description:
				'A row with `onAction` runs instead of being chosen. Here it adds the typed text to the list and selects it.'
		},
		remote: {
			title: 'Filtered by a server',
			description:
				'`filter={null}` leaves the filter to the server. Set `pending` as the text changes, so the keys do not take a row of the old text.'
		},
		variants: { title: 'Variants', description: 'The four looks of the text fields.' },
		sizes: {
			title: 'Sizes',
			description: '`sm`, `default` and `lg`, as tall as the other controls of each size.'
		},
		options: {
			title: 'Rows that cannot be chosen',
			description: '`disabled` keeps a row in the list, so it is clear why it is missing.'
		},
		states: {
			title: 'Invalid, read-only and disabled',
			description: 'The same three states as any field, with one value and with several.'
		},
		field: {
			title: 'In a field',
			description:
				'Inside a `Field.Root`, pass its `aria-labelledby` and `aria-describedby` so the label names the combobox and a screen reader reads the hint or the error with it. `invalid` turns the ring red.'
		},
		virtualized: {
			title: 'A long list',
			description:
				"For thousands of rows, give the array as `items` on the root, a snippet that draws one row, and `virtualizer`: the combobox filters the array itself and the list draws only the rows near its viewport. Rows are one height, the `rowHeight` it is told: 24px, 36 on a touch device, thus read it once the page mounts with `densityHeight('--row-height', 24)` from the density lib. The arrows, Page Up, Page Down, Home and End walk the whole filtered list, and the list says its full count to a screen reader."
		}
	},
	guidelines: [
		'Use a combobox to choose one value or several from a list too long to scan: doctors, labs, countries. For fewer than ten options, a select is quicker to read.',
		'The value must be one of the rows. When any typed text is a fair answer and the list only suggests, use the autocomplete.',
		'Use the `filled` variant in a form, `ghost` in a table cell or a toolbar, and `underline` in a form drawn with lines.',
		'Match the `size` to the buttons beside it, so the row lines up.',
		'Write the `placeholder` as what to type, "Search a doctor", not as a label: it goes when the typing starts.',
		'Give `items` when the value is set before the list has opened, so the input can show the name of the chosen row.'
	],
	accessibility: [
		'In the multiple mode the chips are a list with a name. In the empty input Backspace removes the last one, and the left arrow moves onto them to remove any other.',
		'The input is a `role="combobox"` that points at the list with `aria-activedescendant`: the focus stays in the input while the arrows move through the rows.',
		'As a sheet or a dialog it is a modal `role="dialog"` named by the field, with the focus in its search box; the page behind is inert, and Escape, a press outside and the back gesture of Android close it.',
		'Down and Up open the list and move through it, Home, End, Page Up and Page Down jump, and Enter takes the row. Escape closes the list, and in a dialog it closes only the list.',
		'The open button and the clear button take no tab stop: the keys above already do their work.',
		'A hidden live region says how many rows match while the list is open.',
		'Name it with `aria-label`, or with `aria-labelledby` from a `Field.Root`. `toggleLabel` names the open button, `clearLabel` the clear button and `listLabel` the list.'
	],
	api: [
		{
			part: 'Combobox.Root',
			note: '`class` styles the box. The root takes only these props: give the input its name with `aria-label` or `aria-labelledby`.',
			props: [
				{
					name: 'value',
					type: 'string | number | null | (string | number)[]',
					default: 'null',
					description:
						'The `id` of the chosen row, or of the chosen rows in the multiple mode. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | number | null | (string | number)[]',
					description: 'The value at the start, when no `value` is bound.'
				},
				{
					name: 'onChange',
					type: '(value: string | number | null | (string | number)[]) => void',
					description: 'Runs when a row is taken or the value is cleared.'
				},
				{
					name: 'inputValue',
					type: 'string',
					description: 'The text in the input. Bindable.'
				},
				{
					name: 'onInputChange',
					type: '(value: string) => void',
					description: 'Runs as the text changes.'
				},
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the list shows. Bindable.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					description: 'Runs when the list opens or closes.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'filled'",
					description: 'The look of the box, as the input has.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The height, matched to the buttons of each size.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'What the empty input shows.'
				},
				{
					name: 'tag',
					type: 'Snippet<[{ value: string | number; label: string }]>',
					description:
						'In the multiple mode, the content of the chip of a chosen value. Without it, its text.'
				},
				{
					name: 'items',
					type: 'T[]',
					description:
						'The rows as data, so the name of a chosen value is known before the list opens. With a snippet that draws one row as `children`, the combobox filters them, with or without `virtualizer`.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'Where the rows show: `auto` and `popover` are the popover under the field, on a phone too; `sheet` is a sheet from the bottom of the screen and `dialog` a panel in the middle of it. Decided as the list opens.'
				},
				{
					name: 'sheetTitle',
					type: 'string',
					description:
						'The title of the sheet and the name of the dialog. The default is the name of the field.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: 'labels.done',
					description:
						'The words of the button that closes a sheet, or a dialog with several values.'
				},
				{
					name: 'searchVariant',
					type: "'filled' | 'outline' | 'ghost' | 'underline'",
					default: "'filled'",
					description: 'The look of the search box at the head of the sheet and of the dialog.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description: 'The class of the sheet.'
				},
				{
					name: 'dialogClass',
					type: 'string',
					description: 'The class of the dialog, as a width of its own.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind the sheet and the dialog: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'trigger',
					type: "'focus' | 'input' | 'press'",
					default: "'press'",
					description:
						'What opens the list: the focus, typing, or a press on the box. A sheet or a dialog never opens on focus alone: `focus` is `press` there.'
				},
				{
					name: 'filter',
					type: 'ComboBoxFilter | null',
					description:
						'How the text filters the rows. `null` turns the filter off, for rows a server has already filtered.'
				},
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'One value, or an array of them.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description:
						'Closes the list after a row is taken. On by default in the single mode, off in the multiple.'
				},
				{
					name: 'emptyText',
					type: 'string',
					default: 'labels.noResults',
					description: 'What the list says when the text matches nothing.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as refused, for a `Field.Root` with an error.'
				},
				{
					name: 'pending',
					type: 'boolean',
					default: 'false',
					description: 'Marks the root busy with `data-pending`, while the rows load.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the combobox off.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Shows the value and lets it be read, but not changed.'
				},
				{
					name: 'aria-describedby',
					type: 'string',
					description: 'The id of the hint or the error under the field.'
				},
				{
					name: 'toggleLabel',
					type: 'string',
					default: 'labels.showOptions',
					description: 'The name of the open button, read aloud.'
				},
				{
					name: 'clearLabel',
					type: 'string',
					default: 'labels.clearSelection, or labels.clearInput with no value',
					description: 'The name of the clear button, read aloud.'
				},
				{
					name: 'listLabel',
					type: 'string',
					default: 'labels.options',
					description: 'The name of the list, read aloud.'
				},
				{
					name: 'virtualizer',
					type: '{ rowHeight?: number; overscan?: number }',
					description:
						'Draws only the rows near the viewport. Needs `items` and a row snippet as `children`. `rowHeight` is the height of a row, 24 or 36 on a touch device; without it the first row is measured.'
				}
			]
		},
		{
			part: 'Combobox.Item',
			note: 'Plus every attribute of a `<div>`. The text of the row is what the filter matches, unless `textValue` says otherwise.',
			props: [
				{
					name: 'id',
					type: 'string | number',
					description: 'What the value holds when this row is taken. Required.'
				},
				{
					name: 'textValue',
					type: 'string',
					description:
						'The text the filter and the input use, when the row shows more than its name.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the row in the list but stops it being taken.'
				},
				{
					name: 'onAction',
					type: 'ComboBoxItemActionHandler',
					description:
						'Makes the row an action that runs instead of being chosen, as "Add a new doctor".'
				},
				{
					name: 'closeOnAction',
					type: 'boolean',
					description: 'Closes the list after `onAction` runs.'
				}
			]
		}
	]
};
