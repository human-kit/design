import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Meter from '$lib/components/ui/meter';
</${'script'}>

<Meter.Root label="Storage used" value={212} max={512} low={384} high={461} optimum={0} />
<Meter.Circle label="Seats taken" value={64} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		tones: {
			title: 'Good, fair and bad',
			description:
				'`low` and `high` cut the range in three, and `optimum` says which part is the good one, as in the HTML `<meter>`. The fill takes its colour from that. With no bound it is the primary.'
		},
		segments: {
			title: 'Segments',
			description:
				'`segments` cuts the bar in equal parts, for a count of steps such as the strength of a password.'
		},
		format: {
			title: 'Units and money',
			description:
				'`format` takes the options of `Intl.NumberFormat`, and `tone` sets the colour by hand.'
		},
		sizes: {
			title: 'A ring',
			description:
				'`Meter.Circle` is the same measurement bent into a thick ring over a faint track of its own colour.'
		}
	},
	guidelines: [
		'A meter that scrolls or navigates into view fills from empty, the number counting with it, and moves to a new value with a spring. One that the server already painted on screen stays as it is: the value is readable from the first paint. With reduced motion nothing moves.',
		'Use a meter for a measurement that stands as it is: storage in use, a battery, the strength of a password. For a task that is moving to an end, use `Progress`.',
		'Say in `label` what is measured, and give `format` to show the value in its unit.',
		'Give `low`, `high` and `optimum` only when a value can be good or bad. A plain share of a whole stays in the primary.',
		'Do not let the colour be the only sign of a bad value: keep the number in sight, or say it in words beside the meter.',
		'`tone` paints one colour whatever the value. Use it for a set of meters that are compared, not judged.'
	],
	accessibility: [
		'It renders a `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and the formatted value in `aria-valuetext`.',
		'`label` names the meter. Without one, give it an `aria-label`.',
		'With `low`, `high` or `optimum`, a value outside the good part is read with its status after it: "94%, critical". Translate the two words with `provideLabels`, or write the text with `getValueText`.',
		'The fill holds 3:1 against every ground in each tone, light and dark.'
	],
	api: [
		{
			part: 'Meter.Root',
			note: 'Plus every attribute of a `<div>`, on the meter.',
			props: [
				{ name: 'value', type: 'number', description: 'The measurement. Held within the range.' },
				{ name: 'min', type: 'number', default: '0', description: 'The start of the range.' },
				{ name: 'max', type: 'number', default: '100', description: 'The end of the range.' },
				{ name: 'low', type: 'number', description: 'Where the low part of the range ends.' },
				{ name: 'high', type: 'number', description: 'Where the high part of the range starts.' },
				{
					name: 'optimum',
					type: 'number',
					description: 'The best value: the part of the range that holds it is the good one.'
				},
				{ name: 'label', type: 'string', description: 'What is measured, over the bar.' },
				{
					name: 'showValue',
					type: 'boolean',
					default: 'true',
					description: "Shows the value at the end of the label's line."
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
					description: 'One colour whatever the value, in place of the colour of the status.'
				},
				{
					name: 'segments',
					type: 'number',
					description: 'Splits the track into this many equal steps. Two or more.'
				},
				{
					name: 'format',
					type: 'Intl.NumberFormatOptions',
					description: 'How the value is written. Without it, as a percent of the range.'
				},
				{
					name: 'getValueText',
					type: '(formattedValue: string, value: number, status: MeterStatus) => string',
					description: 'The text a screen reader gets for the value.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				},
				{
					name: 'context',
					type: 'MeterContext',
					description: 'The `percent`, `status` and `formattedValue`. Bindable.'
				}
			]
		},
		{
			part: 'Meter.Circle',
			note: 'The props of `Meter.Root` without `segments`.',
			props: [
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg' | 'xl' | '2xl'",
					default: "'default'",
					description:
						'The ring: 16px, 20px, 32px, 48px or 112px across. The value sits inside at `xl` and `2xl`.'
				}
			]
		}
	]
};
