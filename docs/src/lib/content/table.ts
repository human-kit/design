import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Table from '$lib/components/ui/table';

	const patients = [
		{ id: 1, name: 'Ana Ramírez', doctor: 'Dr. Ortega' },
		{ id: 2, name: 'Luis Gómez', doctor: 'Dr. Ramírez' }
	];
</${'script'}>

<Table.Root aria-label="Patients">
	<Table.Header>
		<Table.Row>
			<Table.Head id="name" rowHeader>Patient</Table.Head>
			<Table.Head id="doctor">Doctor</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each patients as patient (patient.id)}
			<Table.Row id={patient.id}>
				<Table.Cell>{patient.name}</Table.Cell>
				<Table.Cell>{patient.doctor}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A patient list',
			description:
				'A list as a product screen draws it: a search above, the patient pinned at the start while the rest scrolls sideways, the header on top while the rows scroll under it. Each head that orders the list is `sortable`, the patient and the treatment can be resized, and a long treatment ends in an ellipsis. Choose rows and a bar rises over the foot of the list with what is done to them. The next visit is printed in the time zone of the clinic, written out.'
		},
		cells: {
			title: 'Badges, avatars and dates',
			description:
				'A state reads as a `Badge` in its tone, a person as a small `Avatar` beside the name, both on the 20px scale that fits a 32px row. An instant is printed in the zone of the clinic, set in `Intl.DateTimeFormat` and named in the header, and a number takes `tabular-nums` at the end of its cell.'
		},
		sorting: {
			title: 'Sorting',
			description:
				'A `sortable` head turns its name into a button that sets `sortDescriptor`; the table does not reorder the rows, your code sorts them from it. The arrow shows once a column sorts, and a faint pair under the pointer before. In a column aligned to the end, the arrow leads, so the name ends where the numbers end.'
		},
		filters: {
			title: 'Search and filters',
			description:
				'The search and the filters sit above the table and filter the rows your code gives it. When nothing is left, `Table.Empty` says why.'
		},
		selection: {
			title: 'Selection',
			description:
				'With `selectionMode="multiple"`, a `Table.Checkbox` in a column of `width={40}` with the `check` look of `tableStyles` chooses a row, and the one in the header chooses all, or shows a dash while some are. A chosen row takes the grey of the pointer and keeps its ink. `disabledKeys` names the rows that cannot be chosen.'
		},
		actions: {
			title: 'Row actions',
			description:
				'`onRowAction` runs when a row is pressed or `Enter` is pressed on it: to open its record. The rest goes in a menu in a `Table.InteractiveCell` with the `actions` look: its button takes the pointer and the keys, and does not choose or open the row.'
		},
		columns: {
			title: 'Column visibility',
			description:
				'`hiddenColumns` names the columns to leave out: they leave the layout, the keyboard and the column count, and keep their width for when they come back. Here a checkbox group in a popover sets it. The column that names the row always stays.'
		},
		stacked: {
			title: 'Cards on a phone',
			description:
				'`stack="narrow"` draws the table as one list while the frame is under 30rem: the `rowHeader` cell is each row’s title, the checkbox before it and the row’s buttons after it, and every other value stands after its column’s name. An inset line divides the rows. The sortable names stay above, after “Sort by”, and a screen reader still reads a table. `stack` alone does it at every width.'
		},
		resizing: {
			title: 'Column widths',
			description:
				'`width` fixes a column, `defaultWidth` starts it, and `resizable` adds a grip at its end, by pointer or by keyboard, within `minWidth` and `maxWidth`. A cell keeps to one line; `whitespace-normal` on it wraps it. A cell with `truncate` ends its text in an ellipsis; put the whole text in its `title`. While the frame is under 30rem, columns without grips, pins or `fr` widths take the width of their words instead, and long ones go to two lines.'
		},
		pinned: {
			title: 'Pinned columns',
			description:
				'`pin="left"` or `pin="right"` keeps a column at an edge while the frame scrolls sideways, with a rule on the side the rest passes under. On a frame under 30rem, a column pinned at the end, and a pinned checkbox, go back into their places, so there is room to scroll in. The header always stays on top: give the frame a height with `frameClass` and it scrolls under it.'
		},
		grouping: {
			title: 'Groups',
			description:
				'A `Table.SectionRow` heads each group with its count and its total. Its `onAction` runs on a press, `Enter` or `Space`, to fold the group; say so with `aria-expanded`. The rows of a folded group are left out of the body; mark them `fold` and the table eases as they come and go.'
		},
		expandable: {
			title: 'Expandable rows',
			description:
				'A chevron button in a `Table.InteractiveCell` opens a row, and its detail follows as rows of their own in the same columns, a step in and a step smaller: the embryos of a cycle under it. The button carries `aria-expanded`, and the detail rows carry `fold`, so the table eases open and shut.'
		},
		sections: {
			title: 'Sections, footer and totals',
			description:
				'`Table.SectionRow` is a heading across every column, between groups of rows. It is not a data row: it has no checkbox and is never chosen. `Table.Footer` closes the table with a total over a rule.'
		},
		pagination: {
			title: 'Pages',
			description:
				'Slice the rows to the page and put `Pagination` under the table, with the range in words beside it. Every page keeps the same number of rows, so the pager stays where it is.'
		},
		loading: {
			title: 'Loading',
			description:
				'While the rows load, the body has none, and `Table.Empty` shows a `Spinner` with what it waits for. The kit draws no skeletons. Mark the table `aria-busy` meanwhile.'
		},
		empty: {
			title: 'Empty',
			description:
				'Put `Table.Empty` in the body: it shows while the body has no rows, across every column, and says why the list is empty.'
		},
		virtualized: {
			title: 'A long table',
			description:
				'For thousands of rows, give the body the array as `items`, a snippet that draws one row, and `virtualizer={{ rowHeight }}`: only the rows near the viewport are drawn. The frame is the scroller, so give it a height with `frameClass`, and keep every row one height: 32px, or 36 on a touch device when a row can be chosen or opened, thus read it once the page mounts with `Math.max(32, densityHeight(\'--row-height\', 24))` from the density lib. `keyboardNavigation="row"` makes one focus stop per row, not per cell, which is cheaper while rows come and go. Give the table a least width with `class`, so a phone scrolls it sideways.'
		}
	},
	guidelines: [
		'Use a table for records the user compares across the same fields. For a list read one item at a time, use a list.',
		'Tint a row with `--row-fill`, not a background class: the column that stays at the start paints the same tint.',
		'Use `outline` on the page, where the table is a card of its own, and `ghost` inside a card or a panel. A `ghost` table paints nothing at rest; with rows under its header, or columns under a pinned one, these two paint `--table-surface`, the card’s white: on another ground, set it to that one. The rules stop where the text of the first and last column does; `--table-rule-inset: 0px` runs them edge to edge.',
		'Mark the column that names each row with `rowHeader`, as the patient or the invoice number.',
		'Align numbers to the end, with `text-end tabular-nums`, so their digits line up.',
		'Make a column `sortable` when its order helps the task; then sort the rows from `sortDescriptor`.',
		'Use `onRowAction` for a row that opens its record, and `selectionMode` for rows the user acts on together. What is done to the chosen rows goes in a bar that shows while there are any.',
		'Print an instant with its time zone written out, as `timeZone` in `Intl.DateTimeFormat`: without it, the reader guesses the hour.',
		'A table wider than its frame scrolls sideways: it blurs at the side where it goes on, and the `rowHeader` column stays at the start, unless the table pins columns of its own. On a phone, `stack="narrow"` suits a list read row by row; keep the columns when rows are compared.'
	],
	accessibility: [
		'The table is an interactive `grid` over native table markup. Name it with `aria-label` or `aria-labelledby`.',
		'Stacked, it is read as the same table: rows, column and row headers stay, and the names drawn before each value are not read twice.',
		'One tab stop enters the table; the arrows move from cell to cell, header included. `keyboardNavigation="row"` moves by row instead, and `"none"` leaves the body out.',
		'On a `Table.InteractiveCell` the arrows move as on any cell; once the focus is on a control inside it, that control takes the keys and the pointer.',
		'`Space` chooses the focused row. `Enter` runs its action, or chooses it when there is no action. Disabled rows are skipped.',
		'A sort changes `aria-sort` on its head, and a polite live region announces the new order.',
		'A resize grip is a separator: `Enter` starts the resize, the horizontal arrows change the width, `Home` and `End` go to the least and to the width of the content, and `Enter` again ends it.',
		'Cells of a `rowHeader` column are `rowheader` cells, so a screen reader names each row by them.'
	],
	api: [
		{
			part: 'Table.Root',
			note: 'Plus every attribute of a `<table>`, and `hiddenColumns`, `columnWidths`, `defaultColumnWidths`, `onColumnWidthsChange`, `ssrMinTableWidth` and `context` of the primitive.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description:
						'A card of its own around the rows, a soft grey, or the rows on the surface below.'
				},
				{
					name: 'frameClass',
					type: 'string',
					description:
						'The class of the box around the table, which scrolls. Give it a height and the header stays on top of the rows.'
				},
				{
					name: 'stack',
					type: "boolean | 'narrow'",
					default: 'false',
					description:
						'Draws each row as a block of names and values: always, or while the frame is under 30rem. Not for a virtualized body.'
				},
				{
					name: 'sortLabel',
					type: 'string',
					default: "'Sort by'",
					description: 'Said before the names that sort, on a stacked table.'
				},
				{
					name: 'selectionMode',
					type: "'none' | 'single' | 'multiple'",
					default: "'none'",
					description: 'How many rows the user can choose.'
				},
				{
					name: 'selectionBehavior',
					type: "'toggle' | 'replace' | 'checkbox'",
					default: "'toggle'",
					description:
						'What a press on a row does to the choice. With `checkbox`, only the box, `Space` or select-all change it.'
				},
				{
					name: 'selectedKeys',
					type: 'Iterable<TableSelectionKey>',
					description: 'The chosen rows, with `onSelectionChange`.'
				},
				{
					name: 'defaultSelectedKeys',
					type: 'Iterable<TableSelectionKey>',
					description: 'The chosen rows at the start.'
				},
				{
					name: 'onSelectionChange',
					type: '(keys: Set<TableSelectionKey>) => void',
					description: 'Called when the choice changes.'
				},
				{
					name: 'disallowEmptySelection',
					type: 'boolean',
					default: 'false',
					description: 'Keeps at least one row chosen.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<TableSelectionKey>',
					description:
						'The rows the user cannot choose. Under `disabledBehavior="all"` they take no focus or press either.'
				},
				{
					name: 'disabledBehavior',
					type: "'selection' | 'all'",
					default: "'all'",
					description: 'Whether a disabled row only refuses the choice, or every press.'
				},
				{
					name: 'sortDescriptor',
					type: 'TableSortDescriptor',
					description: 'The column and the direction of the sort. Bindable.'
				},
				{
					name: 'defaultSortDescriptor',
					type: 'TableSortDescriptor',
					description: 'The sort at the start.'
				},
				{
					name: 'onSortChange',
					type: '(descriptor: TableSortDescriptor | undefined) => void',
					description: 'Called when a sortable head is pressed.'
				},
				{
					name: 'onRowAction',
					type: '(id: TableSelectionKey) => void',
					description: 'Called when a row is pressed, or `Enter` is pressed on it: to open it.'
				},
				{
					name: 'keyboardNavigation',
					type: "'grid' | 'row' | 'none'",
					default: "'grid'",
					description: 'How far the focus goes into the body: each cell, each row, or none.'
				}
			]
		},
		{
			part: 'Head',
			note: 'The column and its header cell in one part.',
			props: [
				{
					name: 'id',
					type: 'string',
					description: 'The key of the column, the one `sortDescriptor.column` holds. Required.'
				},
				{
					name: 'rowHeader',
					type: 'boolean',
					description: 'Its cells name their rows.'
				},
				{
					name: 'sortable',
					type: 'boolean',
					default: 'false',
					description: 'Its name is a button that sorts the table by it.'
				},
				{
					name: 'resizable',
					type: 'boolean',
					default: 'false',
					description: 'A grip at its end changes its width, by pointer or by keyboard.'
				},
				{
					name: 'width',
					type: 'number | `${number}px` | `${number}%` | `${number}fr`',
					description: 'A width it keeps, also with a grip.'
				},
				{
					name: 'defaultWidth',
					type: 'number | `${number}px` | `${number}%` | `${number}fr`',
					description: 'The width at the start, which a grip can change.'
				},
				{
					name: 'minWidth',
					type: 'number',
					description: 'The least width a resize leaves it, in px.'
				},
				{
					name: 'maxWidth',
					type: 'number',
					description: 'The most width a resize gives it, in px.'
				},
				{
					name: 'pin',
					type: "'left' | 'right'",
					description: 'Keeps it at an edge while the table scrolls sideways.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The name read aloud for the column, when the content is not plain text.'
				}
			]
		},
		{
			part: 'Row',
			note: 'Plus every attribute of a `<tr>`.',
			props: [
				{
					name: 'id',
					type: 'TableSelectionKey',
					description: 'The key of the row, for the choice and for `onRowAction`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					description: 'It cannot be chosen, and the focus skips it.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text that names the row.'
				},
				{
					name: 'fold',
					type: 'boolean',
					default: 'false',
					description:
						'A row that comes and goes under another that opens. The rows below slide to their place and the frame eases its height, instead of the table jumping.'
				}
			]
		},
		{
			part: 'Cell',
			note: 'Plus every attribute of a `<td>`. `InteractiveCell` takes the same, for a cell with controls of its own.',
			props: [
				{
					name: 'columnIndex',
					type: 'number',
					description: 'The column it belongs to, when the row skips columns, as after a `colspan`.'
				}
			]
		},
		{
			part: 'SectionRow',
			note: 'Plus every attribute of a `<tr>`. It draws its one cell across every column.',
			props: [
				{
					name: 'id',
					type: 'TableSelectionKey',
					description: 'The key of the group it heads.'
				},
				{
					name: 'onAction',
					type: '() => void',
					description: 'Called on a press, `Enter` or `Space`: to fold or unfold the group.'
				}
			]
		},
		{
			part: 'Checkbox.Root',
			note: 'Plus every attribute of a `<span>`. In the header it chooses every row, and shows only with `selectionMode="multiple"`.',
			props: [
				{
					name: 'aria-label',
					type: 'string',
					description: 'Its name, in place of the one the table gives it.'
				}
			]
		},
		{
			part: 'Body',
			note: '`Header`, `Body` and `Footer` take every attribute of their element. `Empty` takes a `class` and its content.',
			props: [
				{
					name: 'items',
					type: 'readonly T[]',
					description: 'The rows as data, drawn by the `children` snippet, for a virtualized body.'
				},
				{
					name: 'virtualizer',
					type: 'TableBodyVirtualizer<T>',
					description:
						'Draws only the rows in view: `rowHeight`, and `overscan` for the rows around them.'
				},
				{
					name: 'isSectionItem',
					type: '(item: T) => boolean',
					description: 'Which items are section rows, for a virtualized body.'
				}
			]
		}
	]
};
