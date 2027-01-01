import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Stepper from '$lib/components/ui/stepper';

	const steps = [{ label: 'Stimulation' }, { label: 'Retrieval' }, { label: 'Transfer' }];
</${'script'}>

<Stepper.Root {steps} current={1} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		variants: {
			title: 'Variants',
			description:
				'Two ways to draw the steps ahead. `outline`, the default, stands each one on the edge of a control; `filled` lays it on a soft grey with no edge, as the filled fields and buttons are. The steps done and the current one are the same in both.'
		}
	},
	guidelines: [
		'Use a stepper to show where a process of a few known steps stands: a treatment, an onboarding, a form in parts.',
		'It shows the way, it does not move along it: the page sets `current`, and its own buttons go back and forth.',
		'Keep to the steps that matter, about three to six, each named in a word or two. A longer history is a timeline.',
		'Use `outline` on a plain page, where the edge holds the steps ahead together. Use `filled` inside a card or a panel that already draws edges of its own.',
		'Use `horizontal` at the head of a page, and `vertical` in a side column or where the steps carry a `description`.',
		'A horizontal stepper in less than 32rem, as on a phone, shows the marks alone and names the current step under them. A screen reader hears every step as before.',
		'Set `current` past the last step when the process is over: every step then shows done.'
	],
	accessibility: [
		'It renders an ordered list, `<ol>`, so a screen reader says how many steps there are and which one it is on.',
		'The current step carries `aria-current="step"`.',
		'The others say their state after the label, as "Retrieval, completed" or "Transfer, not started". Change the words with `doneLabel` and `upcomingLabel`.',
		'The numbers, ticks and lines are hidden from assistive technology: the list says the same.',
		'Give the list an `aria-label`, as "Treatment progress", when the page does not name it.'
	],
	api: [
		{
			part: 'Stepper.Root',
			note: 'Plus every attribute of an `<ol>`.',
			props: [
				{
					name: 'steps',
					type: 'StepperStep[]',
					description:
						'The steps, in order, each a `label` and an optional `description`. Required.'
				},
				{
					name: 'current',
					type: 'number',
					default: '0',
					description:
						'The step in progress, from 0. The ones before are done; past the last one, all are.'
				},
				{
					name: 'variant',
					type: "'outline' | 'filled'",
					default: "'outline'",
					description:
						'How the steps ahead are drawn: on the edge of a control, or on a soft grey with no edge.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'A row with lines between the steps, or a column.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: 'labels.stepDone',
					description: 'Read after the label of a step done.'
				},
				{
					name: 'upcomingLabel',
					type: 'string',
					default: 'labels.stepUpcoming',
					description: 'Read after the label of a step ahead.'
				}
			]
		}
	]
};
