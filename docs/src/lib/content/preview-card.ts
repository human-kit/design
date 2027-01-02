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
			title: 'A card for a link',
			description:
				'Rest the pointer on the link, or reach it with the keyboard. A tap follows the link.'
		},
		shared: {
			title: 'One card for several links',
			description:
				'Each `Trigger` gives a `payload` to the same card, which moves from one to the next.'
		}
	},
	guidelines: [
		'A finger that holds a link peeks at the card, the page dimmed behind; a tap follows the link. Dragged away, the card is dismissed.',
		'A hold is not discoverable: what the card says must also be on the page of the link.',
		'Use a `Tooltip` to name a control, and a `Popover` for a panel that opens with a press.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Focus the link, which opens the card, and go on into it.' },
		{ keys: '`Escape`', description: 'Close the card.' },
		{ keys: '`Enter`', description: 'Follow the link.' }
	],
	accessibility: [
		'It opens for keyboard focus after the same delay as for the pointer. `Tab` goes on into the card, and `Escape` closes it.',
		'The link stays a link, and a tap follows it.'
	],
	api: [
		{
			part: 'PreviewCard.Root',
			note: 'Takes what the `Root` of `@human-kit/ui` takes: `open`, `onOpenChange`, `delay`, `closeDelay` and `disabled`.',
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
				{ name: 'offset', type: 'number', default: '8', description: 'The distance from it.' },
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind it: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ payload }]>',
					description: 'The card.'
				}
			]
		}
	]
};
