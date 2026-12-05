import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Collapsible from '$lib/components/ui/collapsible';
</${'script'}>

<Collapsible.Root>
	<Collapsible.Trigger>Previous cycles</Collapsible.Trigger>
	<Collapsible.Panel>Two stimulation cycles in 2025, one transfer.</Collapsible.Panel>
</Collapsible.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a collapsible for one section that most readers skip: older records, advanced settings, the detail behind a total.',
		'Use the `ghost` variant in the flow of a page or a form, where a box would weigh more than what it hides.',
		'Use `outline` for a section that stands on the page on its own, as a card that opens.',
		'Use `filled` where a white card would weigh too much, such as a dense panel or a form: one soft grey panel with no edge, as a filled field.',
		'For several sections in a stack that open one at a time, use the accordion instead: it shares the three looks and keeps the group in step.',
		'Do not hide what the reader needs to finish the task. A required field inside a closed panel is a field nobody fills.'
	],
	accessibility: [
		'The trigger is a native `<button>` with `aria-expanded`, and `aria-controls` points at the panel: the disclosure pattern of WAI-ARIA.',
		'Enter and Space open and close it, as on any button.',
		'The closed panel stays in the page, hidden, so a screen reader skips it and the first opening animates too.',
		'The chevron is hidden from assistive technology: `aria-expanded` already says whether it is open.',
		'`disabled` on the root turns the trigger off and takes it out of the tab order.'
	],
	api: [
		{
			part: 'Collapsible.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description:
						'A quiet row of text, a card of its own, or a soft grey panel with no edge. The trigger and the panel follow it.'
				},
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the panel shows. Bindable.'
				},
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Whether it starts open, when no `open` is given.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					description: 'Runs when the trigger opens or closes the panel.'
				},
				{
					name: 'controlledOpen',
					type: 'boolean',
					default: 'false',
					description:
						'Stops it writing back to `open`: it only reports through `onOpenChange`, so your code can refuse a change.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the trigger off.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Collapsible.Trigger',
			note: 'Plus every attribute of a native `<button>` but `type`, `disabled`, `aria-expanded` and `aria-controls`, which the root sets.',
			props: [
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		},
		{
			part: 'Collapsible.Panel',
			note: 'Plus every attribute of a `<div>`. `class` styles the inner box that holds the text.',
			props: [
				{
					name: 'forceMount',
					type: 'boolean',
					default: 'true',
					description:
						'Keeps the closed panel in the page, hidden. With `false`, it leaves the page once it has closed.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
