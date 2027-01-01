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
			name: 'presentation',
			options: ['auto', 'popover', 'sheet', 'dialog'],
			default: 'auto'
		},
		{ type: 'boolean', name: 'closeOnSelect', default: true },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as DatePicker from '@registry/ui/date-picker';
	import { type DatePickerSize, type DatePickerVariant } from '@registry/ui/date-picker';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let value = $state<string | null>(null);

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as DatePicker from '$lib/components/ui/date-picker';

	let day = $state<string | null>(null);
</${'script'}>

<DatePicker.Root aria-label="Appointment day" bind:value={day}${props(values, controls)} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<DatePicker.Root
			class="w-40"
			aria-label="Appointment day"
			bind:value
			variant={values.variant as DatePickerVariant}
			size={values.size as DatePickerSize}
			presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}
			closeOnSelect={values.closeOnSelect as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
