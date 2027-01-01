import type { ComponentDoc } from './types';
import { controlSizeType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as ToggleGroup from '$lib/components/ui/toggle-group';

	let shown = $state(['all']);
</${'script'}>

<ToggleGroup.Root selectionMode="single" aria-label="Show" bind:value={shown}>
	<ToggleGroup.Item value="all">All</ToggleGroup.Item>
	<ToggleGroup.Item value="mine">Mine</ToggleGroup.Item>
</ToggleGroup.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A toolbar of icons',
			description:
				'With `selectionMode="multiple"` each toggle turns on and off by itself, as text styles do. An icon alone needs its `aria-label`.'
		}
	},
	guidelines: [
		'Use `selectionMode="single"` to pick one of a few values, such as a filter. Add `disallowEmptySelection` when one must always be on.',
		'Use `selectionMode="multiple"` for options that combine: bold, italic and underline.',
		'Use `ghost` in a toolbar, `outline` beside the buttons of a form, and `segment` for a choice of one on a grey panel, where the hover grey of a picked toggle would not show.',
		'To switch between views of the same thing, a list and a calendar, use segmented `Tabs.Root`: they pick a view, a toggle group picks a value.',
		'Keep to two to five toggles. More options read better in a `Select.Root`. A segmented group that still does not fit scrolls inside its rail.'
	],
	accessibility: [
		'The group is a `role="group"`. Name it with `aria-label` or `aria-labelledby`.',
		'The group is one tab stop. The arrow keys move between its toggles, `Home` and `End` go to the first and the last.',
		'Each toggle is a native button with `aria-pressed`; `Enter` and `Space` press it.',
		'A toggle with an icon alone needs an `aria-label`, the same in and out.',
		'In `segment` with one to pick, the chip can be dragged from the picked toggle to another; the value changes when it is let go.'
	],
	api: [
		{
			part: 'ToggleGroup.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'segment'",
					default: "'ghost'",
					description:
						'Toggles with no box, one raised box that holds them all, or chips on a rail. The toggles read it from here.'
				},
				{
					name: 'size',
					type: controlSizeType,
					default: "'default'",
					description: "The size of every toggle, as a `Toggle.Root`'s."
				},
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'Whether one toggle or several can be on.'
				},
				{
					name: 'value',
					type: '(string | number)[]',
					description: 'The values of the toggles that are on. An array in both modes. Bindable.'
				},
				{
					name: 'defaultValue',
					type: '(string | number)[]',
					description: 'The values on at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: (string | number)[]) => void',
					description: 'Called when a press changes what is on.'
				},
				{
					name: 'disallowEmptySelection',
					type: 'boolean',
					default: 'false',
					description: 'Keeps one toggle on: a press on the last one does not turn it off.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The direction of the row, and of the arrow keys.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns off every toggle.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'ToggleGroup.Item',
			note: 'Plus every attribute of a native `<button>`. Its own `selected` and `defaultSelected` are ignored inside a group.',
			props: [
				{
					name: 'value',
					type: 'string | number',
					description: 'What the toggle puts in the group value when it is on.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns this toggle off; the arrow keys skip it.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
