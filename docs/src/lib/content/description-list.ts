import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as DescriptionList from '$lib/components/ui/description-list';
</${'script'}>

<DescriptionList.Root>
	<DescriptionList.Item>
		<DescriptionList.Term>Patient</DescriptionList.Term>
		<DescriptionList.Details>María Fernanda Ruiz</DescriptionList.Details>
	</DescriptionList.Item>
</DescriptionList.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a description list for the facts of one thing: a patient, an invoice, an order. For many things with the same facts, use a table.',
		'Use the `horizontal` layout where there is width: the terms line up in a column and the eye runs down the values.',
		'Use `vertical` in a narrow column, a side panel or a card, where a column of terms would leave the values no room.',
		'Turn `divided` on for a long list read row by row. Five facts or fewer read well without lines.',
		'Set `termWidth` to the longest term, so no term wraps and the values start close to them.',
		'Write an empty value as a dash or as "Not given", never as a blank: a blank reads as a fact still loading.'
	],
	accessibility: [
		'It renders a native `<dl>`, with each term in a `<dt>` and each value in a `<dd>`, so a screen reader reads each value with its term.',
		'`Item` is a `<div>` around one pair, which HTML allows inside a `<dl>` and which keeps the pair together in the layout.',
		'A term with more than one value takes several `Details` in the same `Item`.',
		'The order in the code is the order read aloud: the term always comes before its value, in both layouts.'
	],
	api: [
		{
			part: 'DescriptionList.Root',
			note: 'Plus every attribute of a `<dl>`.',
			props: [
				{
					name: 'layout',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The terms in a column beside the values, or each term over its value.'
				},
				{
					name: 'divided',
					type: 'boolean',
					default: 'false',
					description: 'A thin line between the items. Rows grow from 24px to 32px.'
				},
				{
					name: 'termWidth',
					type: 'string',
					default: "'8rem'",
					description: 'The width of the terms column, in the horizontal layout. Any CSS length.'
				}
			]
		},
		{
			part: 'DescriptionList.Item',
			note: 'Plus every attribute of a `<div>`. It reads the layout of the root, so it has no props of its own.',
			props: [
				{
					name: 'class',
					type: 'string',
					description: 'Classes merged onto the row.'
				}
			]
		},
		{
			part: 'DescriptionList.Term',
			note: 'Plus every attribute of a `<dt>`.',
			props: [
				{
					name: 'class',
					type: 'string',
					description: 'Classes merged onto the term.'
				}
			]
		},
		{
			part: 'DescriptionList.Details',
			note: 'Plus every attribute of a `<dd>`.',
			props: [
				{
					name: 'class',
					type: 'string',
					description: 'Classes merged onto the value.'
				}
			]
		}
	]
};
