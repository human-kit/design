import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Spinner from '$lib/components/ui/spinner';
</${'script'}>

<Spinner.Root label="Loading the patient's history" />`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a spinner for an area that waits on its data and has nothing to show until then.',
		'Say what is loading in `label` when the wait is long enough to read it, or the area is large.',
		'Use `sm` inside a line of small text, `default` in a panel, and `lg` alone in the middle of an empty area, where the label goes under the circle.',
		'For an action the user started, give `pending` to its button instead: the spinner then sits where the user is looking.',
		'For a wait whose length you know, use a progress bar.'
	],
	accessibility: [
		'It is a `role="status"`, so a screen reader reads its words once when it appears, without moving the focus.',
		'With no `label`, it still says "Loading" to a screen reader. Change it with `srLabel`, as "Loading the agenda".',
		'The circle is hidden from assistive technology, and it stops turning when the user asks the system for reduced motion.'
	],
	api: [
		{
			part: 'Spinner.Root',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The circle and the text beside it. The large one puts the label under.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'What is loading, shown beside the circle.'
				},
				{
					name: 'srLabel',
					type: 'string',
					default: 'labels.loading',
					description: 'Read aloud when there is no `label`.'
				}
			]
		}
	]
};
