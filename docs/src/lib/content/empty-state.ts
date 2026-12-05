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
		}
	},
	guidelines: [
		'Use `ghost` inside something that already is a surface: the body of a table, a panel, a page.',
		'Use `outline` for a section of a page that would otherwise be blank, so it still reads as a place.',
		'Use `sm` inside a list, a menu or a popover: it drops the mark and keeps one line of help.',
		'Say why it is empty or what will appear here, not only that it is empty: "Transfers appear here once a date is set".',
		'Offer the one action that fills it, a small button in `actions`. A search with no results offers to clear the filter instead.'
	],
	accessibility: [
		'It renders a plain `<div>` with a paragraph for the title: no role and no live region, since it is content, not an alert.',
		'The mark is hidden from assistive technology. The title and the line under it carry the meaning.',
		'When it replaces the rows of a list as the user types a search, say so elsewhere too, in a live region with the count of results: the swap alone is silent.',
		'The buttons in `actions` are reached with Tab like any other.'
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
					description: '`sm` has no mark and less room, for a list or a popover.'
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
					description: 'The buttons that fill it: `<Button.Root size="sm">`.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'Your own mark in place of the tray. Not drawn at `sm`.'
				}
			]
		}
	]
};
