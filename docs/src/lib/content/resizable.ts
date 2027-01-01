import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Resizable from '$lib/components/ui/resizable';

	let size = $state(35);
</${'script'}>

<Resizable.Root bind:size label="Resize the patient list" class="h-96">
	{#snippet start()}<p class="p-4">Patients</p>{/snippet}
	{#snippet end()}<p class="p-4">Ana Ramírez</p>{/snippet}
</Resizable.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		vertical: {
			title: 'One over the other',
			description:
				'`orientation="vertical"` stacks the panels and the line runs across. The up and down arrows move it.'
		}
	},
	guidelines: [
		'Use it for two views that are read together and that people size to their task: a list and its detail, a record and its notes.',
		'Give the container a height: the panels fill it, and each scrolls on its own inside, with a `ScrollArea.Root`.',
		'Set `min` and `max` so that neither panel can get too narrow to be read. The defaults keep each one at 15% or more.',
		"Keep `size` in the user's settings through `onSizeChange`, so the split is the same at the next visit.",
		'On a narrow screen, show one panel at a time instead of a split.'
	],
	accessibility: [
		'The line is a `role="separator"` that takes the focus, with its value in `aria-valuenow`, `aria-valuemin` and `aria-valuemax`: the share of the first panel.',
		'Name it in `label` by what it resizes, as "Resize the patient list". The default is "Resize the panels".',
		'The arrows move it by 2%, `Shift` and an arrow by 10%, `Home` and `End` to `min` and `max`. Side by side, the arrows turn round when the text runs right to left.',
		'The line is 1px, but the strip that takes the pointer is 13px wide, and a press on it moves the focus to it. Under a finger the strip is 44px and a small pill marks the middle of the line.'
	],
	api: [
		{
			part: 'Resizable.Root',
			props: [
				{
					name: 'start',
					type: 'Snippet',
					description: 'The first panel: on the left, or on top.'
				},
				{
					name: 'end',
					type: 'Snippet',
					description: 'The second panel, which takes the rest of the space.'
				},
				{
					name: 'size',
					type: 'number',
					default: '50',
					description: "The first panel's share, in percent. Bindable."
				},
				{
					name: 'min',
					type: 'number',
					default: '15',
					description: 'The smallest share of the first panel.'
				},
				{
					name: 'max',
					type: 'number',
					default: '85',
					description: 'The largest share of the first panel.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'Side by side, or one over the other.'
				},
				{
					name: 'label',
					type: 'string',
					default: 'labels.resizePanels',
					description: "The line's name, read aloud: what it resizes."
				},
				{
					name: 'onSizeChange',
					type: '(size: number) => void',
					description: 'Called with the new share as the line moves.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the container.'
				}
			],
			note: 'It takes no other attributes: put an id or a role on an element around it.'
		}
	]
};
