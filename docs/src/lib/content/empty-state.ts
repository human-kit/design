import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as EmptyState from '$lib/components/ui/empty-state';
</${'script'}>

<EmptyState.Root title="No invoices yet">
	Invoices appear here once a sale is closed.
</EmptyState.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		icon: {
			title: 'Your own mark',
			description:
				'Give `icon` a snippet to replace the tray. A search that found nothing says so with a mark of its own, and its action clears the filter rather than creating a record.'
		},
		table: {
			title: 'In a table',
			description:
				'At `sm` inside `Table.Empty`: a smaller mark, the type of the rows, and small buttons, so the body keeps the scale of the table.'
		}
	},
	guidelines: [
		'Use `ghost` inside something that already is a surface: the body of a table, a panel, a page.',
		'Use `outline` for a section of a page that would otherwise be blank, so it still reads as a place.',
		'Use `sm` inside a table, a list or a popover: a smaller mark, the type of the rows, and `size="sm"` buttons.',
		'Say why it is empty or what will appear here, not only that it is empty: "Transfers appear here once a date is set".',
		'Offer the action that fills it as an `outline` button, and at most one more as `ghost`. A search with no results offers to clear the filter instead.',
		'Never a primary button. An empty state invites, it does not shout: the primary is kept for the one action a screen is for, and a solid colour in a blank body outweighs everything around it.'
	],
	accessibility: [
		'It renders a plain `<div>` with a paragraph for the title: no role and no live region, since it is content, not an alert.',
		'The mark is hidden from assistive technology. The title and the line under it carry the meaning.',
		'When it replaces the rows of a list as the user types a search, say so elsewhere too, in a live region with the count of results: the swap alone is silent.',
		'The buttons in `actions` are reached with Tab like any other.',
		'Its pieces rise into place one after another when it appears. With reduced motion they only fade in, and quicker.'
	],
	api: [
		{
			part: 'EmptyState.Root',
			note: 'Plus every attribute of a `<div>` but `title`, which is the heading here.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'ghost'",
					description: 'On a card of its own, on a soft grey, or bare.'
				},
				{
					name: 'size',
					type: "'sm' | 'default'",
					default: "'default'",
					description: '`sm` has a smaller mark and less room, for a table, a list or a popover.'
				},
				{
					name: 'title',
					type: 'string',
					description: 'What is empty, in a few words.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The line on why it is empty, or what will appear here.'
				},
				{
					name: 'actions',
					type: 'Snippet',
					description:
						'The buttons that fill it: `<Button.Root variant="outline">`, and a `ghost` one beside it.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'Your own mark in place of the tray, drawn as a thin outline.'
				}
			]
		}
	]
};
