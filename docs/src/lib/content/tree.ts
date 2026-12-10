import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Tree from '$lib/components/ui/tree';
</${'script'}>

<Tree.Root aria-label="Patient files" defaultExpandedKeys={['labs']}>
	<Tree.Item id="labs" title="Lab results">
		<Tree.Item id="blood" title="Blood panel, March" />
		<Tree.Item id="hormones" title="Hormone levels" />
	</Tree.Item>
	<Tree.Item id="consent" title="Consent form" />
</Tree.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		multiple: {
			title: 'Choose several, with the branches',
			description:
				'With `selectionMode="multiple"` each row gets a checkbox, and the propagation is `descendants`: a branch chooses all its rows at once, shows checked when all of them are chosen, and a dash when only some are. Pass `selectionPropagation="none"` for rows that stand alone.'
		},
		virtualized: {
			title: 'A long tree',
			description:
				"For thousands of rows, give the nodes as `items`, a snippet that draws one top-level node, and `virtualizer`: the tree draws only the open rows near its viewport. Rows are one height, the `rowHeight` it is told: 24px, 44 on a touch device, thus read it once the page mounts with `densityHeight('--row-height', 24)` from the density lib, and the tree is the element that scrolls, so give it a height. The arrows, Home, End, typing and opening a branch reach every row. Sections are not drawn, and rows do not slide open."
		}
	},
	guidelines: [
		'Use a tree for things that nest and that the reader opens one level at a time: folders of files, a chart of accounts, permissions by area.',
		'For a single level of groups, an `Accordion.Root` or a plain list is simpler. A tree earns its place from the second level down.',
		'Use `selectionMode="single"` for a tree that drives the page, such as a folder list beside its files; `none` for a tree that only shows; `multiple` to pick several, as permissions.',
		'Give a row `icon` when kinds mix in one tree, folders and files. Leave it out when every row is of one kind.',
		'Use `outline` for a tree on its own card, `ghost` for one inside a panel or a sidebar that is already a box.',
		'Open the branch that matters with `defaultExpandedKeys`, so the reader does not start from a closed list.'
	],
	accessibility: [
		'The tree is a `role="tree"` and each row a `role="treeitem"`, with `aria-expanded` on a branch and `aria-selected` when it can be chosen.',
		'The tree is one tab stop. `ArrowUp` and `ArrowDown` move through the rows, `ArrowRight` opens a branch or goes into it, `ArrowLeft` closes it or goes to its parent. `Home` and `End` go to the first and the last row.',
		'`Space` and `Enter` choose the row, and with `multiple`, `Ctrl` or `Cmd` with `A` chooses every open row. Typing a letter goes to the next row that starts with it.',
		'The chevron opens with the pointer and is named "Open" with the row title, but it is not a tab stop: the arrow keys do its work.',
		'Name the tree with `aria-label`. A `Tree.Section` with a `title` is a `role="group"` named by it.'
	],
	api: [
		{
			part: 'Tree.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description: 'A card around the rows, a soft grey, or the rows straight on the surface.'
				},
				{
					name: 'selectionMode',
					type: "'none' | 'single' | 'multiple'",
					default: "'single'",
					description: 'How many rows can be chosen. `multiple` gives each row a checkbox.'
				},
				{
					name: 'selectionBehavior',
					type: "'replace' | 'toggle'",
					default: "'replace', 'toggle' with multiple",
					description:
						'Whether a press replaces the choice or adds and takes away a row. The default follows the mode.'
				},
				{
					name: 'selectionPropagation',
					type: "'none' | 'descendants'",
					default: "'none', 'descendants' with multiple",
					description:
						'With `descendants`, choosing a branch chooses every row under it, and a branch shows checked when all its rows are and a dash when only some are. With `none` each row stands alone. The default follows the mode.'
				},
				{
					name: 'selectedKeys',
					type: 'Iterable<string | number>',
					description: 'The ids of the chosen rows. Bindable.'
				},
				{
					name: 'defaultSelectedKeys',
					type: 'Iterable<string | number>',
					description: 'The chosen rows at the start, when you give no `selectedKeys`.'
				},
				{
					name: 'expandedKeys',
					type: 'Iterable<string | number>',
					description: 'The ids of the open branches. Bindable.'
				},
				{
					name: 'defaultExpandedKeys',
					type: 'Iterable<string | number>',
					description: 'The open branches at the start, when you give no `expandedKeys`.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<string | number>',
					description: 'The ids of the rows to turn off.'
				},
				{
					name: 'disabledBehavior',
					type: "'all' | 'selection'",
					default: "'all'",
					description:
						'Whether a disabled row is out of reach, or only cannot be chosen and still opens and takes the focus.'
				},
				{
					name: 'disallowEmptySelection',
					type: 'boolean',
					default: 'false',
					description: 'Keeps one row chosen at least.'
				},
				{
					name: 'onSelectionChange',
					type: '(keys: Set<string | number>) => void',
					description: 'Called when the choice changes.'
				},
				{
					name: 'onExpandedKeysChange',
					type: '(keys: Set<string | number>) => void',
					description: 'Called when a branch opens or closes.'
				},
				{
					name: 'onAction',
					type: '(id: string | number) => void',
					description:
						'Called when a row is pressed or `Enter` is hit on it, for a row that opens something.'
				},
				{
					name: 'itemTransition',
					type: 'TreeItemTransition',
					default: 'collapseMotion, 150ms',
					description: 'How the rows of a branch come in and go out when it opens and closes.'
				}
			]
		},
		{
			part: 'Tree.Item',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'title',
					type: 'string',
					description: 'The text of the row. Required.'
				},
				{
					name: 'id',
					type: 'string | number',
					description: 'The key of the row in `selectedKeys`, `expandedKeys` and `disabledKeys`.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'A small icon before the text: a folder, a file.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the row off, as `disabledKeys` would.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text typeahead matches, when it is not the title.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The rows under this one. Giving them makes the row a branch that opens.'
				}
			]
		},
		{
			part: 'Tree.Section',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'title',
					type: 'string',
					description:
						'A small heading over a group of top-level rows. Without it, give `aria-label`.'
				}
			]
		}
	]
};
