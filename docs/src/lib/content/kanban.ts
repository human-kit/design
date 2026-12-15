import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Kanban from '$lib/components/ui/kanban';

	let columns = $state([
		{ id: 'referred', title: 'Referred', cards: [{ id: 'ramirez', name: 'Ana Ramírez' }] },
		{ id: 'tests', title: 'Tests', cards: [{ id: 'castro', name: 'Marta Castro' }] },
		{ id: 'treatment', title: 'Treatment', cards: [] }
	]);
</${'script'}>

<Kanban.Root bind:columns>
	<Kanban.Board label="Patients">
		{#each columns as column (column.id)}
			<Kanban.Column id={column.id} label={column.title}>
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.name}>
						{card.name}
						<Kanban.MoveTargets />
					</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		limits: {
			title: 'Limits and locked columns',
			description:
				'`maxCards` is a limit of the work in progress: the count reads "2 / 2", turns to the warning tone once the column is full, and the column takes no card until one leaves. `locked` keeps a column and its cards where they are, with a lock before its title.'
		},
		actions: {
			title: 'Cards with clicks of their own',
			description:
				'A card that holds a checkbox or a link takes a `Kanban.CardHandle`: only the grip starts a drag, at once on a touch screen. The `actions` snippet of a column puts its controls beside the header, not in it, as the header is the grip that moves the column.'
		}
	},
	guidelines: [
		'Use a board when work moves through stages and the stage is the point: patients through a treatment, tasks through a sprint. For an order with no stages, a `Sortable.List` is enough.',
		'Keep a board to a few columns, about as many as fit on a laptop. It scrolls sideways when wider, and a drag near its edge scrolls it.',
		'A card goes where its centre is, wherever it was grabbed: to the column its centre is over, and between the cards its centre falls between. The columns run as tall as the tallest, so the room under the last card of a short one takes a drop too.',
		'Add `Kanban.MoveTargets` to each card: a menu of moves serves whoever cannot drag, and a phone, where a drag across columns is long.',
		'Put a short title on a card, one or two lines, and the rest in its detail. A tall card makes a column hard to scan and to drag over.',
		'Bind `columns` and let the component write the moves. To save a move first, pass `controlledColumns` and apply it from `onMove` with `applyKanbanMove`.'
	],
	accessibility: [
		'The board is a `role="list"` of columns, each a `role="listitem"`. A column\'s cards are a `role="list"` named by the column\'s `label`.',
		'The header of a column is a `role="button"` named "Move" and the column\'s label: `Space` or `Enter` picks the column up and the arrows move it along the board.',
		"The board is one tab stop and each column's cards one more. `Space` or `Enter` picks a card up, the arrows move it in its column and across to the next, `Space` or `Enter` drops it and `Escape` puts it back.",
		'A polite live region says each step, and after a move the card or the column keeps the focus.',
		'The menu of moves is a button named "Move options for" and the card\'s label, with a menu item for each place the card can go.'
	],
	api: [
		{
			part: 'Kanban.Root',
			note: 'Plus every attribute of a `<div>`. The copy that follows the pointer is in it already, drawn under the body: an ancestor that transforms or contains its layout does not move it off the pointer.',
			props: [
				{
					name: 'columns',
					type: '{ id, cards }[]',
					description:
						'The columns and their cards, in order, one `Kanban.Column` and one `Kanban.Card` each. Bindable: the component writes each move into it.'
				},
				{
					name: 'onMove',
					type: '(details) => void',
					description:
						'Called when a card or a column moves, with its `kind`, before the page changes.'
				},
				{
					name: 'onDragStart',
					type: '(details) => void',
					description: 'Called when a card or a column is picked up.'
				},
				{
					name: 'onDragEnd',
					type: '(details) => void',
					description: 'Called when a drag ends, with a drop or a cancel.'
				},
				{
					name: 'controlledColumns',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the component writing the moves into `columns`: apply them yourself from `onMove`, with `applyKanbanMove`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every drag. The cards and the columns stay in the tab order.'
				},
				{
					name: 'overlay',
					type: 'Snippet<[{ kind, id, columnId, canDrop }]>',
					description:
						'Draws the copy that follows the pointer yourself. The default is a copy of the card or the column, raised.'
				},
				{
					name: 'getCardKey',
					type: '(card) => string | number',
					default: 'card.id',
					description: 'The key of a card: the `id` of its `Kanban.Card`.'
				},
				{
					name: 'touchDelay',
					type: 'number',
					default: '250',
					description:
						'How long a finger rests on a card or a header, in milliseconds, before it picks it up.'
				},
				{
					name: 'haptics',
					type: 'boolean',
					default: 'false',
					description: 'A short vibration when a finger picks up a card.'
				}
			]
		},
		{
			part: 'Kanban.Board',
			note: 'Plus every attribute of a `<div>`. It scrolls sideways when the columns are wider.',
			props: [
				{
					name: 'label',
					type: 'string',
					description: 'The name of the board, for a screen reader and the announcements.'
				}
			]
		},
		{
			part: 'Kanban.Column',
			note: 'Plus every attribute of a `<div>`. Its children are the cards.',
			props: [
				{ name: 'id', type: 'string | number', description: 'The id of the column. Required.' },
				{
					name: 'label',
					type: 'string',
					description: 'The name of the column and of its cards. Required.'
				},
				{
					name: 'title',
					type: 'string',
					default: 'label',
					description: 'The title in the header.'
				},
				{
					name: 'maxCards',
					type: 'number',
					description:
						'A limit of the work in progress. The count reads against it, and a full column takes no card.'
				},
				{
					name: 'locked',
					type: 'boolean',
					default: 'false',
					description: 'The column and its cards do not move, and it takes no card.'
				},
				{
					name: 'accepts',
					type: 'string[] | (card) => boolean',
					description: 'The cards it takes from other columns: their `type`, or a test.'
				},
				{
					name: 'actions',
					type: 'Snippet<[state]>',
					description:
						'Controls beside the header, as a menu of the column. It receives `count`, `full` and `locked`.'
				},
				{
					name: 'emptyText',
					type: 'string',
					default: 'labels.nothingHere',
					description: 'What the column says with no card in it.'
				}
			]
		},
		{
			part: 'Kanban.Card',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{ name: 'id', type: 'string | number', description: 'The key of the card. Required.' },
				{
					name: 'label',
					type: 'string',
					default: 'its text',
					description: 'The name of the card, for its grip, its menu and the announcements.'
				},
				{ name: 'type', type: 'string', description: 'Its kind, for the `accepts` of a column.' },
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the card where it is. It lies flat, its edge only.'
				}
			]
		},
		{
			part: 'Kanban.CardHandle',
			note: 'Plus every attribute of a `<div>`. The default content is a grip icon.',
			props: [
				{
					name: 'aria-label',
					type: 'string',
					default: '"Move" and the label',
					description: 'The name of the grip.'
				}
			]
		},
		{
			part: 'Kanban.MoveTargets',
			note: 'The same part as `Sortable.MoveTargets`.',
			props: [
				{
					name: 'listPosition',
					type: "'start' | 'end'",
					default: "'end'",
					description: 'Where a move to another column puts the card.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ targets, itemLabel, triggerLabel }]>',
					description: 'Shows the places another way, as buttons. The default is a menu.'
				}
			]
		}
	]
};
