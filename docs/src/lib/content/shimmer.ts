import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Shimmer from '$lib/components/ui/shimmer';

	let thinking = $state(true);
</${'script'}>

<Shimmer.Root active={thinking}>
	<Shimmer.Text>{thinking ? 'Thinking' : 'Thought for'}</Shimmer.Text>
	<Shimmer.Elapsed />
</Shimmer.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		thinking: {
			title: 'An agent thinking',
			description:
				'A breathing dot, the words and the seconds while the answer is on its way. `active={false}` is one calm crossfade, in about 300ms: the band and the dot fade where they are with the words, then "Thought for" fades in, turning to the full ink as it comes. The two labels never show at once and nothing slides: the line takes its new layout in the gap, when none of it shows. Turned back on halfway, it starts from where it stands. The answer is the region marked `aria-busy`, not the line.'
		},
		search: {
			title: 'Labels that follow each other',
			description:
				'`Shimmer.Status` shows its `labels` one after the other, every 3 seconds by default. The next label comes in through the Morph, out of a light blur, and its sweep starts a fresh pass. The turning circle says the wait is on a tool, not a thought.'
		},
		thought: {
			title: 'A run that ended',
			description:
				'For a message loaded after its run, give `Shimmer.Elapsed` its `startedAt` and `endedAt` and the root `active={false}`: it renders settled on the server, with no sweep.'
		}
	},
	guidelines: [
		'Use it for the status of work whose length is not known and whose steps have names: an agent thinking, searching, writing. For a wait with nothing to say, use a Spinner. For a known end, use a Progress bar.',
		'Name the work as a verb in its present form ("Thinking", "Searching the records"), and its end in the past with the time it took ("Thought for 12s").',
		'Keep it to one line: a longer label ends in an ellipsis. Under a message or above a result, `default` reads as body text; `sm` goes beside small text; `lg` stands alone over an empty area.',
		'Use `Shimmer.Status` when the work goes through steps you can name. Give it three or four short labels: a label on screen for less than its interval is not read.',
		'`Shimmer.Indicator` is optional. The dot is the default: it breathes at the pace of the sweep, and when the work ends it fades out with the words, without shrinking, its room closing unseen in the gap of the crossfade, since "Thought for 12s" already says it is done. Take the `spinner` for a wait on a tool or a network, where the turning circle is what the user already knows.'
	],
	accessibility: [
		'`Shimmer.Root` is a `role="status"` live region, polite and atomic: a change of its words is read once, and the focus stays where it is.',
		'The root carries no `aria-busy`, on purpose: a screen reader can hold back the changes of a busy live region, and the labels would not be read. Put `aria-busy` on the region the work fills, such as the answer.',
		'The sweep is a copy of the words in `::after`, written as `content: attr(data-text) / ""`: the empty alternative keeps the copy away from a screen reader, so the words are read once.',
		'`Shimmer.Status` announces each label once. `Shimmer.Elapsed` is hidden while it counts and read once with its last value, so the line is not read every second.',
		'With reduced motion there is no sweep: the words stay in the muted ink, the dot holds still, and `Shimmer.Status` stays on its current label. The stop is the same crossfade, quicker.',
		'The muted ink holds 4.5:1 on the page in light and dark, the same as every quiet text of the kit. The band is the full ink, so the words are never less legible under it.'
	],
	api: [
		{
			part: 'Shimmer.Root',
			note: 'Plus every attribute of a `<span>`. It sets `--shimmer-duration`, and `data-active`, `data-settled` and `data-reduced-motion` on itself and on each part.',
			props: [
				{
					name: 'active',
					type: 'boolean',
					default: 'true',
					description:
						'The work runs: the sweep moves, the labels cycle and the seconds count. Off, the pass in progress ends, then the line settles.'
				},
				{
					name: 'duration',
					type: 'number',
					default: '2200',
					description: 'The time of one pass of the sweep, in milliseconds.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description:
						'The type of the line: 12, 13 and 14px under a mouse, 13, 16 and 17px on touch.'
				}
			]
		},
		{
			part: 'Shimmer.Text',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description:
						'The words that the sweep crosses. The primitive copies them into `data-text`.'
				}
			]
		},
		{
			part: 'Shimmer.Status',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'labels',
					type: 'string[]',
					description: 'The labels to show one after the other, such as "Searching" and "Reading".'
				},
				{
					name: 'interval',
					type: 'number',
					default: '3000',
					description: 'The time that each label stays on screen, in milliseconds.'
				},
				{
					name: 'loop',
					type: 'boolean',
					default: 'true',
					description:
						'Goes back to the first label after the last one. Without it, the last label stays.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ label, index }]>',
					description: 'The content in place of the label, with no sweep of its own.'
				}
			]
		},
		{
			part: 'Shimmer.Elapsed',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'startedAt',
					type: 'Date | number',
					description: 'The start of the run. Without it, the count starts when `active` comes on.'
				},
				{
					name: 'endedAt',
					type: 'Date | number',
					description:
						'The end of the run, for a run that ended before the page loaded. Without it, the count stops when `active` goes off.'
				},
				{
					name: 'format',
					type: '(seconds: number) => string',
					description: 'Makes the text from the whole seconds. Without it: `12s`, `1m 5s`, `1h 2m`.'
				}
			]
		},
		{
			part: 'Shimmer.Indicator',
			note: 'Plus every attribute of a `<span>`. Hidden from assistive technology.',
			props: [
				{
					name: 'variant',
					type: "'dot' | 'spinner'",
					default: "'dot'",
					description:
						'A dot that breathes at the pace of the sweep, or the turning circle. When the work ends, either fades out with the words.'
				}
			]
		}
	]
};
