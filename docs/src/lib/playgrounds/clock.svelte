<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'granularity',
			options: ['hour', 'minute', 'second'],
			default: 'minute'
		},
		{
			type: 'choice',
			name: 'hourCycle',
			options: ['12', '24'],
			default: '24',
			labels: { '12': '12 hours', '24': '24 hours' }
		},
		{
			type: 'choice',
			name: 'minuteStep',
			options: ['1', '5', '15'],
			default: '5'
		},
		{ type: 'text', name: 'label', default: 'Appointment' },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Clock from '@registry/ui/clock';
	import { type ClockVariant } from '@registry/ui/clock';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let value = $state<string | null>('09:30');

	function code(values: Values) {
		// The numbers are props of their own: `props()` would quote them as strings.
		const numbers = ` hourCycle={${values.hourCycle}}`;
		const step = values.granularity === 'hour' ? '' : ` minuteStep={${values.minuteStep}}`;
		const label = values.label ? ` label="${values.label}"` : ' aria-label="Time"';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Clock from '$lib/components/ui/clock';

	let time = $state<string | null>('09:30');
</${'script'}>

<Clock.Root${label} bind:value={time}${props(values, controls, ['label', 'hourCycle', 'minuteStep'])}${numbers}${step} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Clock.Root
			bind:value
			variant={values.variant as ClockVariant}
			granularity={values.granularity as 'hour' | 'minute' | 'second'}
			hourCycle={Number(values.hourCycle) as 12 | 24}
			minuteStep={Number(values.minuteStep)}
			label={(values.label as string) || undefined}
			aria-label={values.label ? undefined : 'Time'}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
