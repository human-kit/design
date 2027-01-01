import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Tabs from '$lib/components/ui/tabs';
</${'script'}>

<Tabs.Root value="summary">
	<Tabs.List aria-label="Patient record">
		<Tabs.Tab value="summary">Summary</Tabs.Tab>
		<Tabs.Tab value="documents">Documents</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="summary">Last visit on 12 March.</Tabs.Panel>
	<Tabs.Panel value="documents">Twelve documents, all signed.</Tabs.Panel>
</Tabs.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		bound: {
			title: 'Open a tab from elsewhere',
			description:
				'`bind:value` holds the open tab, so the page can read it and set it: a button in one panel that sends the reader to another, or a tab kept in the URL.'
		}
	},
	guidelines: [
		'Use `line` for the sections of a page or a card: titles over a rule, the open one underlined.',
		'Use `segment` to switch between views of the same thing, such as a list and a calendar. Two to four options, each a word, or an icon and a word.',
		'Keep the labels short and of one kind: nouns for sections, not a mix of nouns and verbs.',
		'Give `count` when the reader picks a tab by how much it holds. Zero is left out, so an empty tab stays quiet.',
		'Do not use tabs for steps that go in order, or for content the reader has to compare: they show one panel at a time.',
		'A segmented set with more tabs than fit scrolls inside its rail and brings the picked one into view; on a phone the tabs share the width. A long `line` strip scrolls on a touch device only, and is better split.'
	],
	accessibility: [
		'The list is a `role="tablist"`, each tab a `role="tab"` button with `aria-selected` and `aria-controls`, and each panel a `role="tabpanel"` named by its tab.',
		'The list is one tab stop. The arrow keys move between the tabs and wrap at the ends; `Home` and `End` go to the first and the last enabled one.',
		'With `keyboardActivation="automatic"` an arrow opens the tab it lands on. Use `manual` when a panel is slow to draw: the arrows only move the focus, and `Enter` or `Space` opens.',
		'`Tab` from the list goes into the open panel, so its content is one key away.',
		'Name the list with `aria-label` when nothing on the page already says what the tabs split.',
		'A disabled tab is skipped by the arrow keys.',
		'The chip of a `segment` set can be dragged from the picked tab to another; the tab opens when it is let go.'
	],
	api: [
		{
			part: 'Tabs.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'line' | 'segment'",
					default: "'line'",
					description:
						'Titles over a rule, or a few options on a rail. The parts read it from here.'
				},
				{
					name: 'value',
					type: 'string | number | null',
					description: 'The value of the open tab. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string | number | null',
					description:
						'The open tab at the start, when you give no `value`. With neither, the first enabled tab opens.'
				},
				{
					name: 'onChange',
					type: '(value: string | number | null) => void',
					description: 'Called when another tab opens.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops the write-back to `value`: the tab changes only when the parent sends the new value down from `onChange`.'
				},
				{
					name: 'keyboardActivation',
					type: "'automatic' | 'manual'",
					default: "'automatic'",
					description: 'Whether an arrow key opens the tab it lands on, or only moves the focus.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every tab.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<string | number>',
					description: 'The values of the tabs to turn off, as `disabled` on each would.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Tabs.List',
			note: 'Plus every attribute of a `<div>`. It draws the line, or the chip, that slides to the open tab.',
			props: [
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Tabs.Tab',
			note: 'Plus every attribute of a native `<button>`, but `type`, `role` and `aria-selected`, which the tab sets.',
			props: [
				{
					name: 'value',
					type: 'string | number',
					description: 'Which panel the tab opens. Required.'
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'An icon before the label.'
				},
				{
					name: 'count',
					type: 'number',
					description: 'How many items the panel holds, after the label. Zero is left out.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the tab off; the arrow keys skip it.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Tabs.Panel',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'value',
					type: 'string | number',
					description: 'The tab that opens this panel. Required.'
				},
				{
					name: 'forceMount',
					type: 'boolean',
					default: 'false',
					description:
						'Keeps the panel in the DOM while it is closed, hidden and inert, so its state stays: a half-filled form, a scroll position.'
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
