import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Timeline from '$lib/components/ui/timeline';
</${'script'}>

<Timeline.Root>
	<Timeline.Item title="Embryo transfer" time="26 Nov, 9:30" datetime="2026-11-26T09:30" tone="green">
		One blastocyst, day 5.
	</Timeline.Item>
	<Timeline.Item title="Consent signed" time="20 Nov" datetime="2026-11-20" />
</Timeline.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a timeline for things that already happened, in order: the history of a record, the steps of a treatment so far. For steps still to come, use a `Stepper.Root`.',
		'Put the newest event first when the reader comes for the latest news; the oldest first when the story reads from its start. Keep one order across the app.',
		'Give `tone` for what the event means in the app, the same tone as its badge elsewhere. Leave the plain grey for events that need no colour.',
		'Use `icon` when the kind of event matters more than its state: a call, a note, a payment. Icons and dots can mix in one list.',
		'Use `ghost`, the default, in the flow of a page or inside something that already frames it, such as a card, a dialog or a side panel. Use `outline` for a history that stands on the page as a card of its own, and `filled` for one that should read lighter than a card, beside filled fields.',
		'Keep the title to a few words and the description to a line or two. A long text belongs on the page the event links to.'
	],
	accessibility: [
		'It renders an `<ol>` of `<li>`: a screen reader says how many events there are and which one it is on.',
		'The time is a `<time>` element; give `datetime` in ISO so machines read the moment the text shows.',
		'The dots, the icons and the line are hidden from assistive technology. The tone is colour alone, so say in the title what it means when it matters.',
		'It takes no focus of its own. A link or a button in a description is reached with `Tab` as usual.'
	],
	api: [
		{
			part: 'Timeline.Root',
			note: 'Plus every attribute of an `<ol>`.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description:
						'What the list stands on: nothing, a white card of its own, or a soft grey panel with no edge. The dots and the icon tiles are the same in all three.'
				}
			]
		},
		{
			part: 'Timeline.Item',
			note: 'Plus every attribute of an `<li>`.',
			props: [
				{
					name: 'title',
					type: 'string',
					description: 'What happened, in a few words. Required.'
				},
				{
					name: 'time',
					type: 'string',
					description: 'When it happened, as shown: "12 Mar, 9:30".'
				},
				{
					name: 'datetime',
					type: 'string',
					description: 'The same moment in ISO, `2026-03-12T09:30`, for the `<time>` element.'
				},
				{
					name: 'tone',
					type: "'gray' | 'blue' | 'cyan' | 'teal' | 'green' | 'amber' | 'orange' | 'red' | 'pink' | 'violet'",
					default: "'gray'",
					description: 'The colour of the dot, from the badge tones.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'A small icon on a round tile, in place of the dot.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The description, under the title.'
				}
			]
		}
	]
};
