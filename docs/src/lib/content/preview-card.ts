import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as PreviewCard from '$lib/components/ui/preview-card';
</${'script'}>

<PreviewCard.Root>
	<PreviewCard.Trigger href="/doctors/lucia" payload={lucia}>Lucía Fernández</PreviewCard.Trigger>
	<PreviewCard.Content>
		{#snippet children({ payload })}
			<strong>{payload.name}</strong>
		{/snippet}
	</PreviewCard.Content>
</PreviewCard.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'One card, several links',
			description:
				'Give each link a `payload`. The card slides from one to the next, and a `{#key}` block fades the new content in.'
		}
	},
	guidelines: [
		'A touch does not open the card: what it says must also be on the page of the link.',
		'Use a `Tooltip` to name a control, and a `Popover` for a panel that opens with a press.'
	],
	accessibility: [
		'It opens for keyboard focus after the same delay as for the pointer. `Tab` goes on into the card, and `Escape` closes it.',
		'The link stays a link, and a tap follows it.'
	],
	api: [
		{
			part: 'PreviewCard.Root',
			note: 'The `Root` of `@human-kit/ui`, with `open`, `onOpenChange`, `delay`, `closeDelay` and `disabled`.',
			props: []
		},
		{
			part: 'PreviewCard.Trigger',
			note: 'Plus every attribute of an `<a>`.',
			props: [
				{ name: 'payload', type: 'unknown', description: 'What the card shows for this link.' }
			]
		},
		{
			part: 'PreviewCard.Content',
			props: [
				{
					name: 'placement',
					type: 'Placement',
					default: "'bottom-start'",
					description: 'Where it stands against the link.'
				},
				{ name: 'offset', type: 'number', default: '6', description: 'The distance from it.' },
				{
					name: 'children',
					type: 'Snippet<[{ payload }]>',
					description: 'The card.'
				}
			]
		}
	]
};
