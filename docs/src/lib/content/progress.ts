import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Progress from '$lib/components/ui/progress';
</${'script'}>

<Progress.Root label="Exporting records" value={62} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		format: {
			title: 'A value in its unit',
			description:
				'By default the value reads as a percent of the range. Give `format` the options of `Intl.NumberFormat` to show the value itself, as "340 MB", and `getValueText` to tell a screen reader the whole of it.'
		}
	},
	guidelines: [
		'Use it for a task that takes more than a second or two and whose end is known: an export, an upload, a sync.',
		'Pass `value={null}` while the end is not known yet, and a number as soon as it is. A bar that only moves says nothing of how long is left.',
		'Say in `label` what is in progress, as a verb: "Exporting records", not "Progress".',
		'Use `size="sm"` inside a row or a card, where the bar is one detail among others.',
		'For a short wait inside a button, use its `pending` state instead of a bar beside it.'
	],
	accessibility: [
		'It renders a `role="progressbar"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and the formatted value in `aria-valuetext`.',
		'`label` names the bar. Without one, give it an `aria-label`.',
		'While the value is `null` the bar has no `aria-valuenow`: a number for a task of no known end would be wrong.',
		'Where motion is reduced, the bar of no known end stands still: the whole track turns a faint primary in place of the moving stretch.',
		'A screen reader does not hear every change. Announce the end of the task in a toast or in the page.'
	],
	api: [
		{
			part: 'Progress.Root',
			note: 'Plus every attribute of a `<div>`, on the bar.',
			props: [
				{
					name: 'value',
					type: 'number | null',
					description:
						'How far the task is, between `min` and `max`. `null` while its end is not known.'
				},
				{
					name: 'min',
					type: 'number',
					default: '0',
					description: 'The value at the start of the task.'
				},
				{
					name: 'max',
					type: 'number',
					default: '100',
					description: 'The value at the end of the task.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'What is in progress, over the bar.'
				},
				{
					name: 'showValue',
					type: 'boolean',
					default: 'true',
					description: "Shows the value at the end of the label's line, while it is known."
				},
				{
					name: 'size',
					type: "'sm' | 'default'",
					default: "'default'",
					description: 'The thickness of the track: 4px or 6px.'
				},
				{
					name: 'format',
					type: 'Intl.NumberFormatOptions',
					description: 'How the value is written. Without it, as a percent of the range.'
				},
				{
					name: 'getValueText',
					type: '(formattedValue: string, value: number | null) => string',
					description: 'The text a screen reader gets for the value.'
				},
				{
					name: 'aria-valuetext',
					type: 'string',
					description: 'The text a screen reader gets for the value. It wins over `getValueText`.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				},
				{
					name: 'context',
					type: 'ProgressContext',
					description:
						'The state of the bar: `percent`, `status` and `formattedValue`, for a shape of your own. Bindable.'
				}
			]
		}
	]
};
