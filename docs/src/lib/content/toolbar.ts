import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Toolbar from '$lib/components/ui/toolbar';
	import * as Button from '$lib/components/ui/button';
</${'script'}>

<Toolbar.Root aria-label="Report">
	<Button.Root variant="ghost">Print</Button.Root>
	<Toolbar.Separator />
	<Button.Root variant="ghost">Sign</Button.Root>
</Toolbar.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		groups: {
			title: 'Groups that open and a moving fill',
			description:
				'`collapsed` shuts a group and opens it again, such as the tools of a selection. `pill` slides one fill to the chosen toggle.'
		},
		actions: {
			title: 'What does not fit',
			description:
				'`Toolbar.Actions` shows as many actions as there is room for and puts the rest in a menu, so the bar never takes a second row.'
		},
		disabled: {
			title: 'A group that is off',
			description:
				'`disabled` on a group, or on the whole toolbar, turns its controls off. They stay in the arrows’ path, so a screen reader can still find them.'
		},
		vertical: {
			title: 'Down a side',
			description: '`orientation="vertical"` stacks the controls, and the up and down arrows move.'
		}
	},
	guidelines: [
		'Use it for three controls or more that act on the same thing. Two buttons are only two buttons.',
		'Put the controls in as they are, with their `ghost` look: a button, a toggle group, a link, a field, the trigger of a menu.',
		'Name each group with `aria-label`, and set the groups apart with a `Separator`.',
		'Over content that scrolls, give the bar the floating surface: `class="bg-overlay glass shadow-lg"`.',
		'Give a group `pill` for a choice of one, and `collapsed` for controls that only apply some of the time.',
		'Do not put one inside `Composer.Toolbar`: that one is already a toolbar.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Into and out of the toolbar, which is one stop.' },
		{ keys: 'Arrow keys', description: 'Move between the controls.' },
		{ keys: '`Home` / `End`', description: 'The first or the last control.' }
	],
	accessibility: [
		'It renders a `role="toolbar"` with one stop for `Tab`. The arrows move between the controls, `Home` and `End` go to the ends.',
		'A text field keeps its caret keys, and lets the focus go at the ends of its text.',
		'Give it an `aria-label`, and each icon button one of its own.'
	],
	api: [
		{
			part: 'Toolbar.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description: 'The controls alone, in a box with an edge, or on a soft grey.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The direction, and the arrows that move.'
				},
				{
					name: 'loop',
					type: 'boolean',
					default: 'true',
					description: 'Past one end, the arrows come back from the other.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns every control off.'
				}
			]
		},
		{
			part: 'Toolbar.Group',
			props: [
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns its controls off.'
				},
				{
					name: 'pill',
					type: 'boolean',
					default: 'false',
					description: 'One fill that travels to the toggle that is on.'
				},
				{
					name: 'collapsed',
					type: 'boolean',
					description: 'Given, the group shuts and opens, and its neighbours slide.'
				}
			]
		},
		{
			part: 'Toolbar.Actions',
			props: [
				{
					name: 'actions',
					type: 'ToolbarAction[]',
					description: '`label`, `icon`, `onAction`, `disabled` and `intent` of each.'
				},
				{
					name: 'size',
					type: "'icon-sm' | 'icon' | 'icon-lg'",
					default: "'icon'",
					description: 'The size of each button.'
				},
				{ name: 'moreLabel', type: 'string', description: 'The name of the button of the rest.' }
			]
		},
		{ part: 'Toolbar.Separator', note: 'A line across the toolbar.', props: [] }
	]
};
