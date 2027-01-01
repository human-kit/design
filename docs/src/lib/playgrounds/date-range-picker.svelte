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
			name: 'visibleMonths',
			options: ['1', '2'],
			default: '2',
			labels: { '1': 'One month', '2': 'Two months' }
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
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import {
		type DateRangePickerSize,
		type DateRangePickerVariant
	} from '@registry/ui/date-range-picker';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let value = $state<{ start: string; end: string } | null>(null);

	function code(values: Values) {
		// A number is a prop of its own: `props()` would quote it as a string.
		const months = values.visibleMonths === '2' ? '' : ` visibleMonths={${values.visibleMonths}}`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as DateRangePicker from '$lib/components/ui/date-range-picker';

	let dates = $state<{ start: string; end: string } | null>(null);
</${'script'}>

<DateRangePicker.Root aria-label="Treatment dates" bind:value={dates}${props(values, controls, ['visibleMonths'])}${months} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<DateRangePicker.Root
			class="w-64"
			aria-label="Treatment dates"
			bind:value
			variant={values.variant as DateRangePickerVariant}
			size={values.size as DateRangePickerSize}
			visibleMonths={values.visibleMonths === '2' ? undefined : 1}
			presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
