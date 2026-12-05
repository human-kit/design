import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Progress from '$lib/components/ui/progress';
</${'script'}>

<Progress.Root label="Exporting records" value={62} />
<Progress.Circle label="Uploading scans" value={40} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		sizes: {
			title: 'A ring',
			description:
				'`Progress.Circle` is the same progress bent into a ring, for a place too small for a bar: a row, a corner of a card. It takes the props of the bar. Its value sits beside it, and inside it at `xl`, the one size it fits in.'
		},
		tones: {
			title: 'Tones',
			description:
				'`tone` says what the amount means: `success` for a task done, `warning` and `danger` for a quota running out. Without one it is the primary.'
		},
		indeterminate: {
			title: 'No known end',
			description:
				'With `value={null}` a stretch of the bar crosses it, and a quarter of the ring turns at the pace of the Spinner.'
		},
		segments: {
			title: 'Steps',
			description:
				'`segments` splits the bar into equal steps, for a task counted in steps, as a form of four pages. Set `max` to the count and the value to the step.'
		},
		row: {
			title: 'In a row',
			description:
				'The small ring fits a row of 24px: one per file of an upload, its value beside it.'
		},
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
		'Use `Progress.Circle` where a bar has no room: in a row, beside a file name, in a corner. Use `xl` alone, where the value inside it is the point.',
		'Give `tone` for what the amount means, not to decorate: a quota at 97% is `danger`, an export at 97% is not.',
		'Use `segments` only for a task made of a few steps (two to six). A long task is a plain bar.',
		'For a short wait inside a button, use its `pending` state instead of a bar beside it.'
	],
	accessibility: [
		'It renders a `role="progressbar"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and the formatted value in `aria-valuetext`.',
		'`label` names the bar. Without one, give it an `aria-label`.',
		'While the value is `null` the bar has no `aria-valuenow`: a number for a task of no known end would be wrong.',
		'The ring is the same `role="progressbar"`: its circles are hidden from assistive technology, and `label` beside it names it.',
		'Where motion is reduced, the bar and the ring of no known end stand still: the whole track turns a faint fill in place of the moving stretch.',
		'The fill holds 3:1 against every ground in each tone, light and dark: it is drawn in the `-ink` tokens, not the solids.',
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
					name: 'tone',
					type: "'primary' | 'success' | 'warning' | 'danger'",
					default: "'primary'",
					description: 'The colour of the fill.'
				},
				{
					name: 'segments',
					type: 'number',
					description:
						'Splits the track into this many equal steps. Two or more; a task of no known end ignores it.'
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
		},
		{
			part: 'Progress.Circle',
			note: 'Plus `min`, `max`, `format`, `getValueText`, `aria-valuetext`, `element`, `context` and every attribute of a `<div>`, as `Progress.Root`.',
			props: [
				{
					name: 'value',
					type: 'number | null',
					description:
						'How far the task is, between `min` and `max`. `null` while its end is not known.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'What is in progress, beside the ring.'
				},
				{
					name: 'showValue',
					type: 'boolean',
					default: 'true',
					description: 'Shows the value: inside the ring at `xl`, beside it at the other sizes.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg' | 'xl'",
					default: "'default'",
					description: 'The ring: 16px, 20px, 32px or 48px across.'
				},
				{
					name: 'tone',
					type: "'primary' | 'success' | 'warning' | 'danger'",
					default: "'primary'",
					description: 'The colour of the fill.'
				}
			]
		}
	]
};
