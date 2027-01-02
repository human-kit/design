<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'choice', name: 'layout', options: ['start', 'split'], default: 'start' },
		{ type: 'boolean', name: 'steppers', default: true },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as NumberField from '@registry/ui/number-field';
	import {
		type NumberFieldLayout,
		type NumberFieldSize,
		type NumberFieldVariant
	} from '@registry/ui/number-field';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let cycles = $state<number | null>(3);

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as NumberField from '$lib/components/ui/number-field';

	let cycles = $state<number | null>(3);
</${'script'}>

<NumberField.Root aria-label="Cycles" bind:value={cycles} min={0} max={12}${props(values, controls)} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="w-40">
			<NumberField.Root
				aria-label="Cycles"
				bind:value={cycles}
				min={0}
				max={12}
				variant={values.variant as NumberFieldVariant}
				size={values.size as NumberFieldSize}
				layout={values.layout as NumberFieldLayout}
				steppers={values.steppers as boolean}
				invalid={values.invalid as boolean}
				readonly={values.readonly as boolean}
				disabled={values.disabled as boolean}
			/>
		</div>
	{/snippet}
</Playground>
