import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Sortable from '$lib/components/ui/sortable';

	let steps = $state([
		{ id: 'blood', title: 'Blood draw' },
		{ id: 'ultrasound', title: 'Ultrasound' },
		{ id: 'consult', title: 'Consultation' }
	]);
</${'script'}>

<Sortable.Root>
	<Sortable.List id="visit" label="Visit steps" bind:items={steps}>
		{#each steps as step (step.id)}
			<Sortable.Item id={step.id} label={step.title}>
				<Sortable.Handle />
				{step.title}
				<Sortable.MoveTargets />
			</Sortable.Item>
		{/each}
	</Sortable.List>
</Sortable.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		connected: {
			title: 'Across lists',
			description:
				'Lists under one `Sortable.Root` trade rows: a row goes from one to the other by a drag, by the keyboard (the arrows across the list go to the next one), or from its menu, which names each other list. The list it goes to takes the hover grey while the row is over it.'
		},
		constrained: {
			title: 'Limits',
			description:
				'`maxItems` caps a list: full, it takes no row from another one, and the move to it shows disabled in the menu. `disabled` on an item keeps it where it is: its grip fades and its text goes quiet. `accepts` on a list takes only the rows of some `type`. `emptyText` is what a list says with no row in it.'
		},
		horizontal: {
			title: 'A row, without a grip',
			description:
				'`orientation="horizontal"` lays the items in a row, and the arrows move them left and right. Without a `Sortable.Handle` the whole item starts a drag: under a mouse after a move of 5px, so a click stays a click; on a touch screen after the finger rests 250ms, so a swipe still scrolls.'
		}
	},
	guidelines: [
		'Use a sortable list when the order is the content: the steps of a visit, the columns of a table, the priority of a queue. To choose a few items out of many, a `TransferList.Root` with `reorder` says more.',
		'Give each row a `Sortable.Handle` when the row has clicks of its own, a link or a checkbox, or when the list scrolls on a phone: only the grip starts a drag, and the rest of the row scrolls the page.',
		'Add `Sortable.MoveTargets` to each row: some people cannot drag, and a menu of moves is quicker than a drag over a long list.',
		'Bind `items` on each list and let the component write the moves. To check a move with a server first, pass `controlledItems` and apply it from `onMove` with `applySortableMove`.',
		'Use `outline` for a list on its own card, `filled` for one on a page that is already white, and `ghost` for one inside a panel.',
		'Keep a list to a few dozen rows. A drag over a long list is slow work; give a long one a search or a menu of moves.'
	],
	accessibility: [
		'Each list is a `role="list"` named by its `label`, each row a `role="listitem"`. With a grip, the grip is a `role="button"` named "Move" and the row\'s `label`; without one, the row is the tab stop, described as a sortable item.',
		'Each list is one tab stop, and the arrows move through its rows. `Space` or `Enter` picks a row up, the arrows move it, also into the next list, `Home` and `End` take it to the ends, `Space` or `Enter` drops it and `Escape` puts it back.',
		'A polite live region says each step: the pick up, each new place, the drop and the cancel. After a move the row keeps the focus.',
		'The menu of moves is a button named "Move options for" and the row\'s label; each choice is a menu item in the locale, disabled where the row cannot go.',
		'Give each item a `label` when its text holds more than its name: the announcements and the grip use it.'
	],
	api: [
		{
			part: 'Sortable.Root',
			note: 'Plus every attribute of a `<div>`. The copy that follows the pointer is in it already, drawn under the body: an ancestor that transforms or contains its layout does not move it off the pointer.',
			props: [
				{
					name: 'onMove',
					type: '(details) => void',
					description:
						'Called when an item moves, with `itemId`, `from`, `to` and `reason` (`pointer`, `keyboard` or `menu`), before the page changes.'
				},
				{
					name: 'onDragStart',
					type: '(details) => void',
					description: 'Called when an item is picked up.'
				},
				{
					name: 'onDragEnd',
					type: '(details) => void',
					description: 'Called when a drag ends, with a drop or a cancel.'
				},
				{
					name: 'controlledItems',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the component writing the moves into `items`: apply them yourself from `onMove`, with `applySortableMove`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every drag. The rows stay in the tab order.'
				},
				{
					name: 'overlay',
					type: 'Snippet<[{ itemId, listId, canDrop }]>',
					description:
						'Draws the copy that follows the pointer yourself. The default is a copy of the row, raised.'
				},
				{
					name: 'haptics',
					type: 'boolean',
					default: 'false',
					description: 'A short vibration when a finger picks up a row.'
				},
				{
					name: 'dragThreshold',
					type: 'number',
					default: '5',
					description: 'How far a mouse or a pen moves, in pixels, before a press is a drag.'
				},
				{
					name: 'touchDelay',
					type: 'number',
					default: '250',
					description:
						'How long a finger rests on a row with no grip, in milliseconds, before it picks the row up.'
				},
				{
					name: 'autoScroll',
					type: 'boolean',
					default: 'true',
					description: 'Scrolls the nearest container, then the window, near an edge.'
				},
				{
					name: 'getAnnouncement',
					type: '(details) => string | null | undefined',
					description: 'Replaces what the live region says.'
				}
			]
		},
		{
			part: 'Sortable.List',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{ name: 'id', type: 'string | number', description: 'The id of the list. Required.' },
				{
					name: 'items',
					type: 'T[]',
					description:
						'The rows, in order, one `Sortable.Item` each. Bindable: the component writes each move into it.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name of the list, for a screen reader and the announcements.'
				},
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description: 'A card around the rows, a soft grey, or the rows straight on the surface.'
				},
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description: 'A column of rows or a row of items. The arrow keys follow it.'
				},
				{
					name: 'accepts',
					type: 'string[] | (item) => boolean',
					description: 'The rows it takes from other lists: their `type`, or a test.'
				},
				{
					name: 'maxItems',
					type: 'number',
					description: 'The most rows it holds. Full, it takes no row from another list.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Its rows do not move, and it takes none.'
				},
				{
					name: 'emptyText',
					type: 'string',
					default: 'labels.nothingHere',
					description: 'What the list says with no row in it.'
				},
				{
					name: 'getItemKey',
					type: '(item: T) => string | number',
					default: 'item.id',
					description: 'The key of an entry of `items`: the `id` of its row.'
				}
			]
		},
		{
			part: 'Sortable.Item',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{ name: 'id', type: 'string | number', description: 'The id of the row. Required.' },
				{
					name: 'label',
					type: 'string',
					default: 'its text',
					description: 'The name of the row, for its grip, its menu and the announcements.'
				},
				{
					name: 'type',
					type: 'string',
					description: 'Its kind, for the `accepts` of a list.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the row where it is. It stays in the tab order.'
				}
			]
		},
		{
			part: 'Sortable.Handle',
			note: 'Plus every attribute of a `<div>`. The default content is a grip icon.',
			props: [
				{
					name: 'delayTouch',
					type: 'boolean',
					default: 'false',
					description:
						'Makes a finger rest on the grip before a drag, as on a row: for a large grip a swipe should still scroll.'
				},
				{
					name: 'aria-label',
					type: 'string',
					default: '"Move" and the label',
					description: 'The name of the grip.'
				}
			]
		},
		{
			part: 'Sortable.MoveTargets',
			props: [
				{
					name: 'listPosition',
					type: "'start' | 'end'",
					default: "'end'",
					description: 'Where a move to another list puts the row.'
				},
				{
					name: 'itemId',
					type: 'string | number',
					default: 'the row around it',
					description: 'The row it moves.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ targets, itemLabel, triggerLabel }]>',
					description:
						'Shows the places another way, as buttons. Each target has a `label`, `disabled` and `move()`. The default is a menu.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'The class names of the button that opens the menu.'
				}
			]
		}
	]
};
