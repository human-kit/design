import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Pagination from '$lib/components/ui/pagination';

	let page = $state(1);
</${'script'}>

<Pagination.Root bind:page count={24} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		summary: {
			title: 'With the range shown',
			description:
				'Say which records the page holds, "41–50 of 236", beside the row. The numbers of the pages alone do not tell how long the list is.'
		}
	},
	guidelines: [
		'Use it under a long list or a table that the server returns a page at a time.',
		'Keep `siblings` at 1. The row then has seven places at most and keeps its width as the page moves, so the arrows stay under the pointer.',
		'Load the new page in `onPageChange`, or from the bound `page`, and scroll back to the top of the list.',
		'For a feed read from top to bottom, or a list short enough for one screen, load more on scroll or show it all instead.',
		'In another language, set its words once for the app with `provideLabels` (see Labels), or give `label`, `previousLabel`, `nextLabel` and `pageLabel` to one pagination.'
	],
	accessibility: [
		'It renders a `<nav>` named "Pagination", in `label`, with the pages in a list.',
		'Each page is a `<button>` named "Page 4"; the current one has `aria-current="page"`.',
		'The ellipsis is hidden from screen readers: the numbers on each side of it say what is skipped.',
		'At the first or the last page its arrow stays in place, disabled, and leaves the tab order.',
		'The arrows turn round when the text runs right to left.'
	],
	api: [
		{
			part: 'Pagination.Root',
			note: 'Plus every attribute of a `<nav>`.',
			props: [
				{
					name: 'page',
					type: 'number',
					default: '1',
					description: 'The current page, from 1. Bindable.'
				},
				{
					name: 'count',
					type: 'number',
					description: 'How many pages there are.'
				},
				{
					name: 'siblings',
					type: 'number',
					default: '1',
					description: 'Pages shown on each side of the current one.'
				},
				{
					name: 'onPageChange',
					type: '(page: number) => void',
					description: 'Called with the new page, after a press that changes it.'
				},
				{
					name: 'label',
					type: 'string',
					default: 'labels.pagination',
					description: 'The name of the `<nav>`.'
				},
				{
					name: 'previousLabel',
					type: 'string',
					default: 'labels.previousPage',
					description: 'The name of the left arrow.'
				},
				{
					name: 'nextLabel',
					type: 'string',
					default: 'labels.nextPage',
					description: 'The name of the right arrow.'
				},
				{
					name: 'pageLabel',
					type: '(page: number) => string',
					default: 'labels.page',
					description: 'The name of each page.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the `<nav>`.'
				}
			]
		},
		{
			part: 'paginationRange',
			note: 'The places the row shows, for a pagination of your own: page numbers, and `gap-start` or `gap-end` for an ellipsis.',
			props: [
				{
					name: 'page',
					type: 'number',
					description: 'The current page.'
				},
				{
					name: 'count',
					type: 'number',
					description: 'How many pages there are.'
				},
				{
					name: 'siblings',
					type: 'number',
					default: '1',
					description: 'Pages on each side of the current one.'
				}
			]
		}
	]
};
