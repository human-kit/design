import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Slider from '$lib/components/ui/slider';

	let weight = $state(72);
</${'script'}>

<Slider.Root label="Weight" bind:value={weight} min={30} max={150} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		steps: {
			title: 'Steps',
			description:
				'`step` sets the values the thumb lands on. With a few of them, `marks` draws a dot at each, so the scale reads before it is touched.'
		},
		range: {
			title: 'Range',
			description:
				'Give `value` an array and the slider draws one thumb per number. `minStepsBetweenThumbs` keeps them apart, and `thumbLabels` names each one for a screen reader.'
		}
	},
	guidelines: [
		'Use a slider for a value where about is good enough, and where seeing it move helps: a weight, a range of ages, a volume.',
		'For an exact number, use a number field. A slider over a wide range is hard to stop on one value.',
		'Keep `showValue`: the number at the end of the label is what tells the user where the thumb is.',
		'Format the value with `formatOptions`, as a unit or a percent, so it reads as what it is.',
		'Use `onChangeEnd`, not `onChange`, for work that must not run on each move of a drag, as a request to the server.'
	],
	accessibility: [
		'The root is a `role="group"` named by `label`, or by `aria-label` when there is none.',
		'Each thumb holds a native `<input type="range">` with `aria-valuenow` and `aria-valuetext`. A range of two thumbs names them "Minimum" and "Maximum" unless `thumbLabels` says otherwise.',
		'The arrows step, `PageUp`, `PageDown` and `Shift` with an arrow move a large step, and `Home` and `End` go to the ends. The horizontal arrows follow the direction of the text.',
		'A press on the track moves the thumb there and focuses it without a ring. A key after it shows the ring.',
		'`description` describes the slider through `aria-describedby`. `invalid` puts `aria-invalid` on the thumbs.'
	],
	api: [
		{
			part: 'Slider.Root',
			note: 'Plus every attribute of a `<div>`, and `id`, `name`, `form`, `controlledValue`, `largeStep`, `getValueText` and `aria-labelledby` of the primitive.',
			props: [
				{
					name: 'value',
					type: 'number | number[]',
					description: 'One number for one thumb, an ascending array for a range. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'number | number[]',
					description: 'The value at the start, when you give no `value`. The default is `min`.'
				},
				{
					name: 'min',
					type: 'number',
					default: '0',
					description: 'The lowest value.'
				},
				{
					name: 'max',
					type: 'number',
					default: '100',
					description: 'The highest value.'
				},
				{
					name: 'step',
					type: 'number',
					default: '1',
					description: 'The distance between two values.'
				},
				{
					name: 'minStepsBetweenThumbs',
					type: 'number',
					default: '0',
					description: 'The steps two thumbs of a range keep between them.'
				},
				{
					name: 'marks',
					type: 'boolean',
					default: 'false',
					description: 'Draws a dot at each step, up to fifty of them.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name over the track. Without it, give `aria-label`.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A line under the track.'
				},
				{
					name: 'showValue',
					type: 'boolean',
					default: 'true',
					description: 'Shows the value at the end of the line of the label.'
				},
				{
					name: 'formatOptions',
					type: 'Intl.NumberFormatOptions',
					description: 'The format of the value shown and read aloud.'
				},
				{
					name: 'thumbLabels',
					type: 'string[]',
					description: 'One name per thumb, for a range: `["Youngest", "Oldest"]`.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description:
						'The direction of the track. A vertical one is at least 96px tall and grows into a parent with a height.'
				},
				{
					name: 'onChange',
					type: '(value: number | number[], details: SliderChangeDetails) => void',
					description: 'Called on each change, also on each move of a drag.'
				},
				{
					name: 'onChangeEnd',
					type: '(value: number | number[], details: SliderChangeDetails) => void',
					description: 'Called when a drag or a key press ends.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the slider off and takes the thumbs out of the tab order.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the thumbs in the tab order, but the value does not change.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as wrong: the fill and the label turn red.'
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
