import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Accordion from '$lib/components/ui/accordion';
</${'script'}>

<Accordion.Root>
	<Accordion.Item value="fees">
		<Accordion.Trigger>What does the fee cover?</Accordion.Trigger>
		<Accordion.Panel>The visits, the scans and the procedure.</Accordion.Panel>
	</Accordion.Item>
</Accordion.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use `outline` for an accordion that stands on the page, and `ghost` inside something that already frames it, such as a dialog or a card.',
		'Use `filled` where a white card would weigh too much, such as a dense panel or a form: the rows on one soft grey panel with no edge, as a filled field.',
		'Keep the default `selectionMode="single"` when the rows are steps or alternatives, read one at a time. Use `multiple` for a list of questions, where the reader compares answers.',
		'Write each trigger as the question or the name of what it holds, short enough for one line: its button is 32px tall and does not wrap well.',
		'Do not hide what most readers need behind a row. An accordion saves room for what only some of them open.',
		'Past six or so rows, set `region={false}` on each panel, so a screen reader’s list of landmarks is not flooded.'
	],
	accessibility: [
		'Each trigger is a `<button>` inside a heading, `<h3>` by default. Set `level` on the trigger so it agrees with the headings above it.',
		'The trigger carries `aria-expanded` and `aria-controls`; the panel is a `region` named by its trigger.',
		'`Tab` reaches each trigger. The arrow keys move between triggers, `Home` and `End` go to the first and the last, and `Enter` or `Space` open and close the row.',
		'A closed panel stays in the page, `hidden` and `inert`: its content is not read and cannot take the focus.',
		'A disabled item keeps its row in sight and leaves the arrow-key order.'
	],
	api: [
		{
			part: 'Accordion.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description:
						'On a card of its own, on a soft grey panel with no edge, or the rules between the rows only.'
				},
				{
					name: 'value',
					type: '(string | number)[]',
					description: 'The values of the open items. Bindable.'
				},
				{
					name: 'defaultValue',
					type: '(string | number)[]',
					description: 'The items open at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: (string | number)[]) => void',
					description: 'Called with the open items after the user opens or closes a row.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the accordion writing back to `value`: it only reports through `onChange`, so the parent can refuse a change.'
				},
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'Whether one row can be open at a time, or several.'
				},
				{
					name: 'disallowEmptySelection',
					type: 'boolean',
					default: 'false',
					description: 'Keeps one row open at all times.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every row.'
				},
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description: 'The axis of the arrow keys between the triggers.'
				},
				{
					name: 'loop',
					type: 'boolean',
					default: 'true',
					description: 'From the last trigger, the arrow goes back to the first, and the other way.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Accordion.Item',
			note: 'Plus every attribute of a `<div>`. It groups a trigger and its panel and draws nothing.',
			props: [
				{
					name: 'value',
					type: 'string | number',
					description: 'Required. The name of the row, unique in the accordion.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off this row alone.'
				}
			]
		},
		{
			part: 'Accordion.Trigger',
			note: 'Plus every attribute of a `<button>`, but `type`, `disabled` and the ARIA state, which the accordion sets.',
			props: [
				{
					name: 'level',
					type: '1 | 2 | 3 | 4 | 5 | 6',
					default: '3',
					description: 'The level of the heading around the trigger.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		},
		{
			part: 'Accordion.Panel',
			note: 'Plus every attribute of a `<div>`. `class` goes on the inner box that pads the text.',
			props: [
				{
					name: 'forceMount',
					type: 'boolean',
					default: 'true',
					description:
						'Keeps a closed panel in the page, hidden, so it opens with its motion the first time too.'
				},
				{
					name: 'region',
					type: 'boolean',
					default: 'true',
					description: 'Makes the panel a `region` landmark. Turn it off past six or so rows.'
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
