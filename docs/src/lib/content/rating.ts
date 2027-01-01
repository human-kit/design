import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Rating from '$lib/components/ui/rating';

	let score = $state(0);
</${'script'}>

<Rating.Root label="How was the visit?" bind:value={score} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		half: {
			title: 'Half stars',
			description:
				'`precision={0.5}` takes half values: the pointer fills half a star at its near side, and each arrow key moves by a half.'
		},
		readonly: {
			title: 'Showing a score',
			description:
				'`readonly` shows a score that cannot be changed, as the average of a list. It stays in the tab order, so a screen reader can still reach the value.'
		}
	},
	guidelines: [
		'Use it to ask for, or to show, a score on a short scale where more is better: a visit, a service, a result.',
		'Keep the five stars of the default `count`. A longer scale is hard to read at a glance, and stars do not suit a scale with a middle.',
		'Ask whole stars when a person gives the score; half stars are for an average that you show.',
		'Turn `showValue` on when the exact value matters, as "3.5 of 5" next to an average.',
		'A press on the chosen star clears the score, at the release. Turn `allowClear` off when a score, once given, must stay.',
		'A press can be dragged across the stars, with a finger or a mouse: the score follows it, and the star under it grows.'
	],
	accessibility: [
		'With whole stars it is a `role="radiogroup"` and each star a `role="radio"` named "3 of 5". With half stars it is one `role="slider"`, since a radio cannot say 3.5.',
		'The arrows move the score by one step, `Home` and `End` go to the lowest and the highest score, and `Delete` or `Backspace` clear it while `allowClear` is on.',
		'`label` names the rating; without one, give it an `aria-label`. The description is read with it through `aria-describedby`.',
		'`invalid` sets `aria-invalid` and turns the label red. `required` sets `aria-required`.',
		'With reduced motion the stars keep their size under a drag.'
	],
	api: [
		{
			part: 'Rating.Root',
			note: 'Plus every attribute of a `<div>`, on the rating.',
			props: [
				{
					name: 'value',
					type: 'number',
					default: '0',
					description: 'The score, from 0 to `count`. 0 is no score. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'number',
					description: 'The score at the start, when you give no `value`.'
				},
				{
					name: 'count',
					type: 'number',
					default: '5',
					description: 'How many stars there are.'
				},
				{
					name: 'precision',
					type: 'number',
					default: '1',
					description: 'The step between two scores. 0.5 takes half stars.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The size of a star: 16px, 20px or 24px.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name over the stars. Without it, name the rating with `aria-label`.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A line under the stars.'
				},
				{
					name: 'showValue',
					type: 'boolean',
					default: 'false',
					description: "Shows the score as text at the end of the label's line."
				},
				{
					name: 'onChange',
					type: '(value: number, details: RatingChangeDetails) => void',
					description: 'Called on each change.'
				},
				{
					name: 'onChangeEnd',
					type: '(value: number, details: RatingChangeDetails) => void',
					description:
						'Called when a run of changes ends: on a press, or when a key is let go. For work that must not run on each key repeat.'
				},
				{
					name: 'allowClear',
					type: 'boolean',
					default: 'true',
					description: 'A press on the current star, or `Delete`, puts the score back to 0.'
				},
				{
					name: 'controlledValue',
					type: 'boolean',
					default: 'false',
					description:
						'Stops writing back to `value`: it reports through `onChange` only, so the parent can refuse a change.'
				},
				{
					name: 'getItemLabel',
					type: '(value: number, count: number) => string',
					description: 'The name of one star, read aloud. "3 of 5" by default.'
				},
				{
					name: 'getValueText',
					type: '(value: number, count: number) => string',
					description: 'The text of the score, shown and read aloud. "No rating" at 0.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Turns the label red and sets `aria-invalid`.'
				},
				{
					name: 'required',
					type: 'boolean',
					default: 'false',
					description: 'Sets `aria-required`.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the stars in the tab order, but the score does not change.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Fades the rating and takes it out of the tab order.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden input that carries the score in a form.'
				},
				{
					name: 'form',
					type: 'string',
					description: 'The id of the form of the hidden input, when the rating is outside it.'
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
