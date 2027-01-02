import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import { goto } from '$app/navigation';
	import * as CommandPalette from '$lib/components/ui/command-palette';
	import { type CommandPaletteItem } from '$lib/components/ui/command-palette';

	const items: CommandPaletteItem[] = [
		{ id: 'calendar', label: 'Open the calendar', group: 'Go to', onSelect: () => goto('/calendar') },
		{ id: 'patients', label: 'Find a patient', group: 'Go to', keywords: 'search record', onSelect: () => goto('/patients') }
	];
</${'script'}>

<CommandPalette.Root {items} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		virtualized: {
			title: 'A long list',
			description:
				'With `virtualized`, the palette draws only the rows near its viewport, for thousands of commands: one per patient record. The search, the arrows and Enter still reach every row.'
		}
	},
	guidelines: [
		'Mount one palette for the whole app, in the root layout. It listens for Ctrl K, or ⌘ K on a Mac, on the window, and two would both open.',
		'Put in it the pages and the actions people reach for often. It is a shortcut, not the only way: each command should also live somewhere on the screen.',
		'Start each `label` with a verb, "Open the calendar", so a row says what it does.',
		'Put a few commands in `suggested`, the recent ones or the likely ones now, so the palette answers before anything is typed.',
		'Add `keywords` with the words people use for a command when they are not in its label: "appointment" for "New visit".',
		'`shortcut` only shows the keys at the end of the row. Bind those keys yourself: the palette does not listen for them.',
		'Set `hotkey={false}` where Ctrl K already means something, such as inside a text editor.'
	],
	accessibility: [
		'It opens as a modal dialog named by `label`: the focus stays in it, and the page behind is hidden from a screen reader.',
		'The search takes the focus when it opens, and the focus goes back to where it was when it closes, also when the palette was opened by its keys.',
		'Up and Down move through the rows that match, Enter runs one, and Escape closes the palette at once instead of first clearing the text.',
		'The search is a combobox over a list of options, each group named by its heading. Both are named by `label`, and the number of matches is announced as it changes.',
		'Icons and shortcuts are hidden from assistive technology: the label and the description of each row say it all.',
		'On a phone it is a sheet that stands on the on-screen keyboard, with a Cancel button beside the search. A swipe down closes it too.'
	],
	api: [
		{
			part: 'CommandPalette.Root',
			note: 'It takes only these props: `class` styles the panel.',
			props: [
				{
					name: 'items',
					type: 'CommandPaletteItem[]',
					description: 'The commands, in the order they are listed. Required.'
				},
				{
					name: 'query',
					type: 'string',
					default: "''",
					description: 'What is typed in the search. Bindable. Empty each time it opens.'
				},
				{
					name: 'filter',
					type: 'boolean',
					default: 'true',
					description:
						'`false` lists `items` as they are, for results that a server or a search index has already found and put in order.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					description: 'Whether the palette shows. Bindable, to open it from a button.'
				},
				{
					name: 'hotkey',
					type: 'boolean',
					default: 'true',
					description:
						'Opens and closes it with Ctrl K, or ⌘ K on a Mac, from anywhere on the page.'
				},
				{
					name: 'label',
					type: 'string',
					default: 'labels.commandPalette',
					description: 'The name of the dialog and of the search, read aloud.'
				},
				{
					name: 'placeholder',
					type: 'string',
					default: 'labels.commandPlaceholder',
					description: 'What the empty search shows.'
				},
				{
					name: 'emptyText',
					type: 'string',
					default: 'labels.nothingMatches',
					description: 'What the palette says when the search matches nothing.'
				},
				{
					name: 'suggested',
					type: 'string[]',
					description:
						'The ids listed first while nothing is typed, in this order and under their own heading.'
				},
				{
					name: 'suggestedLabel',
					type: 'string',
					default: 'labels.suggestions',
					description: 'The heading of the suggested commands.'
				},
				{
					name: 'loading',
					type: 'boolean',
					default: 'false',
					description:
						'Shows a spinner by the search, and `labels.loading` while there is no row: the items are on their way.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'sheet' | 'dialog'",
					default: "'auto'",
					description: '`auto` is a sheet from the bottom on a phone and a dialog elsewhere.'
				},
				{
					name: 'virtualized',
					type: 'boolean',
					default: 'false',
					description:
						'Draws only the rows near the viewport. A list of more than 100 rows does it by itself.'
				},
				{
					name: 'searchVariant',
					type: "'filled' | 'outline' | 'ghost' | 'underline'",
					default: "'filled'",
					description: 'The look of the search box.'
				},
				{
					name: 'hints',
					type: 'boolean',
					default: 'true',
					description:
						'The keys at the foot, with what each does. Never shown on touch, where there are no such keys.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind it: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'hintLabels',
					type: '{ open: string; move: string; close: string }',
					default: "{ open: 'Open', move: 'Move', close: 'Close' }",
					description:
						'The words beside the keys. By default `labels.hintOpen`, `labels.hintMove` and `labels.close`.'
				}
			]
		},
		{
			part: 'CommandPaletteItem',
			note: 'The type of each entry of `items`. The palette closes and clears its search before it calls `onSelect`.',
			props: [
				{
					name: 'id',
					type: 'string',
					description: 'A key unique among the items. Required.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'What the row says and what the search matches. Required.'
				},
				{
					name: 'onSelect',
					type: '() => void',
					description: 'What the command does. Required.'
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'The icon at the start of the row.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A few words after the label. The search reads them too.'
				},
				{
					name: 'group',
					type: 'string',
					description: 'The heading the command is listed under.'
				},
				{
					name: 'shortcut',
					type: 'string[]',
					description: "The keys shown at the end of the row, as `['Ctrl', 'N']`."
				},
				{
					name: 'keywords',
					type: 'string',
					description: 'More words the search finds it by.'
				}
			]
		}
	]
};
