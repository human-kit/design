import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Button from '$lib/components/ui/button';
	import * as Tooltip from '$lib/components/ui/tooltip';
	import Printer from '@lucide/svelte/icons/printer';

	let print = $state<HTMLButtonElement | null>(null);
</${'script'}>

<Button.Root variant="outline" size="icon" aria-label="Print" bind:element={print}><Printer /></Button.Root>
<Tooltip.Root anchor={print} text="Print the prescription" />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		shortcut: {
			title: 'A toolbar with shortcuts',
			description:
				'`shortcut` writes the keys that do the same after the text, quieter. Inside a `Tooltip.Group`, once the first tooltip has opened, the same label travels to the next button as the pointer or the focus moves along the toolbar, and takes its words.'
		}
	},
	guidelines: [
		'Use a tooltip to say what an icon button does, or to add the keys that do it. Keep it to a few words.',
		'Never put in a tooltip what the reader needs to finish the task: a touch screen shows it only on a long press. Put it on the page.',
		'Nothing in a tooltip can be pressed. For a link or a button in a floating box, use a `Popover.Root`.',
		'Describe the control, do not repeat its name: "Print the prescription" for a button named "Print".',
		'Wrap a toolbar in one `Tooltip.Group`: moving from button to button does not wait each time, and one label travels along the row instead of blinking out and in.',
		'Use a `Tooltip.Provider` instead for tooltips that only share their timing, far apart on the page.'
	],
	accessibility: [
		'The text is a `role="tooltip"`, and the anchor gets `aria-describedby` while it shows: a screen reader reads it after the name.',
		'It is a description, not a name. A button with an icon alone still needs its `aria-label`.',
		'A focus from the keyboard opens it at once; the pointer opens it after the delay. `Escape` closes it.',
		'The pointer can cross to the tooltip and rest on it without closing it. A long press opens it on touch.',
		'Anchor it to an element that takes the focus, or the keyboard never shows it. A disabled button does not: use `aria-disabled` on it instead.',
		'In a `Tooltip.Group` the label is one element: the control it reaches points at it with `aria-describedby`, and its words change before that, thus each control is read with its own text.',
		'With reduced motion the label of a group does not travel: it changes place and words at once.'
	],
	api: [
		{
			part: 'Tooltip.Root',
			note: 'It wraps nothing: it listens to the element in `anchor`, which keeps its own component.',
			props: [
				{
					name: 'anchor',
					type: 'HTMLElement | null',
					description: 'The element it describes. Get it with `bind:element`. Required.'
				},
				{
					name: 'text',
					type: 'string',
					description: 'What the tooltip says. Required.'
				},
				{
					name: 'shortcut',
					type: 'string',
					description: 'The keys that do the same, after the text: "Ctrl B".'
				},
				{
					name: 'placement',
					type: "'top' | 'bottom' | 'left' | 'right' | 'top-start' | ...",
					default: "'top'",
					description: 'The side of the anchor it shows on. It flips when there is no room.'
				},
				{
					name: 'offset',
					type: 'number',
					default: '6',
					description: 'The gap to the anchor, in pixels.'
				},
				{
					name: 'delay',
					type: 'number',
					default: '600',
					description:
						'Milliseconds from the pointer resting on the anchor to the open. A provider sets it for the tooltips inside.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Stops the tooltip from opening.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the tooltip box.'
				}
			]
		},
		{
			part: 'Tooltip.Group',
			note: 'One label for a row of controls: it travels from control to control. The `Tooltip.Root`s inside draw nothing of their own, they say what the label shows for each anchor.',
			props: [
				{
					name: 'delay',
					type: 'number',
					default: '600',
					description: 'Milliseconds from the pointer resting on the first control to the open.'
				},
				{
					name: 'closeDelay',
					type: 'number',
					default: '100',
					description: 'Milliseconds from the pointer leaving to the close.'
				},
				{
					name: 'skipDelay',
					type: 'number',
					default: '300',
					description:
						'Milliseconds after a close in which the next control opens at once, the label travelling to it from where it was.'
				}
			]
		},
		{
			part: 'Tooltip.Provider',
			note: 'It renders nothing of its own: it only shares the timing with the tooltips inside.',
			props: [
				{
					name: 'delay',
					type: 'number',
					default: '600',
					description: 'The open delay of every tooltip inside.'
				},
				{
					name: 'closeDelay',
					type: 'number',
					default: '100',
					description: 'Milliseconds from the pointer leaving to the close.'
				},
				{
					name: 'skipDelay',
					type: 'number',
					default: '300',
					description: 'Milliseconds after a close in which the next tooltip opens at once.'
				}
			]
		}
	]
};
