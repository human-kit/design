import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Badge from '$lib/components/ui/badge';
	import * as OverflowRow from '$lib/components/ui/overflow-row';

	const tags = ['Allergy', 'Diabetes', 'Hypertension', 'Asthma', 'Pregnant'];
</${'script'}>

<OverflowRow.Root items={tags} getKey={(tag) => tag} getLabel={(tag) => tag}>
	{#snippet children({ item })}
		<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
	{/snippet}
</OverflowRow.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		table: {
			title: 'In a table cell',
			description:
				'The row measures the cell it sits in, padding taken off, so a column of treatments keeps every patient to one line. Give the column a width, here one its grip can change: drag it and the badges fold into the chip, or come back out.'
		},
		list: {
			title: 'Beside a name',
			description:
				'In a line shared with something that keeps its width, wrap the row in a `min-w-0 flex-1` box: that box is what the row measures. Badges with a tone fold the same way. The chip stays a plain count, and `moreLabel` says what it counts, "2 more flags".'
		},
		resizable: {
			title: 'In a panel that resizes',
			description:
				'The row watches its parent, so it follows a width that changes after it is drawn: a split panel, a sidebar that folds, a window made narrower. Drag the divider.'
		},
		plain: {
			title: 'A count alone',
			description:
				'Without `getLabel` the chip is plain text, "+3", and no stop for the keyboard. Use it where the hidden items are one press away anyway, as in a row that opens a detail.'
		},
		reserve: {
			title: 'Sharing the line',
			description:
				'The row measures its parent. When something else sits beside it in that parent, as a button, give its width in `reserve` and the row leaves that much free.'
		}
	},
	guidelines: [
		'Use it for a list of short labels that must keep to one line: the tags of a record, the people on a case, the filters in force.',
		'Give `getLabel` whenever the items have a name: the chip becomes a button that opens what it hides in a popover.',
		'Keep the items about the same size. The row shows them in order, so one long item early on pushes the short ones after it out.',
		'Put it in a box of a known width, a table cell or a card. In a box that grows with its content everything fits, and nothing is counted.',
		'For a list the reader has to scan in full, let it wrap on several lines instead.'
	],
	accessibility: [
		'The hidden items are not in the row: a screen reader reads the ones shown, then the count.',
		'The chip reads "3 more", from `moreLabel`. The "+3" that the eye sees is hidden from screen readers.',
		'With `getLabel` the chip is a `<button>` named "3 more: PGT-A, ICSI, Second cycle". A tap, a click, Enter or Space opens a dialog with the hidden items; Escape closes it and gives the focus back.',
		'The row clips sideways, and it pads its ends by 4px so the focus ring of a chip or an item is not cut.'
	],
	api: [
		{
			part: 'OverflowRow.Root',
			note: 'Plus every attribute of a `<div>`, on the row.',
			props: [
				{
					name: 'items',
					type: 'T[]',
					description: 'The full list, in the order to show it.'
				},
				{
					name: 'getKey',
					type: '(item: T, index: number) => string | number',
					description: 'A stable key for each item, for the keyed loop and the measure.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ item: T; index: number }]>',
					description:
						'Draws one item: in the row, once more out of sight to be measured, and in the popover of the chip. It must not have effects.'
				},
				{
					name: 'getLabel',
					type: '(item: T) => string',
					description:
						'The name of an item. With it the chip is a button that opens the hidden items.'
				},
				{
					name: 'moreLabel',
					type: 'string',
					default: 'labels.more',
					description: 'The word read after the count: "3 more".'
				},
				{
					name: 'reserve',
					type: 'number',
					default: '0',
					description: 'Pixels of the parent to keep free for what sits beside the row.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the row.'
				}
			]
		}
	]
};
