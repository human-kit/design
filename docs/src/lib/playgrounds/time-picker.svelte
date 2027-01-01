<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{
			type: 'choice',
			name: 'granularity',
			options: ['hour', 'minute', 'second'],
			default: 'minute'
		},
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet', 'dialog'],
			default: 'auto'
		},
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as TimePicker from '@registry/ui/time-picker';
	import { type TimePickerSize, type TimePickerVariant } from '@registry/ui/time-picker';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let time = $state<string | null>('09:30');

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as TimePicker from '$lib/components/ui/time-picker';

	let time = $state<string | null>('09:30');
</${'script'}>

<TimePicker.Root aria-label="Appointment time"${props(values, controls)} bind:value={time} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<TimePicker.Root
			presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}
			aria-label="Appointment time"
			class={values.granularity === 'second' ? 'w-36' : 'w-32'}
			bind:value={time}
			variant={values.variant as TimePickerVariant}
			size={values.size as TimePickerSize}
			granularity={values.granularity as 'hour' | 'minute' | 'second'}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
