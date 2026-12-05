<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	// `split` is a count of cells, not a state: the dash stays, halfway, as a real code reads.
	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'default'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{
			type: 'choice',
			name: 'type',
			options: ['numeric', 'alphanumeric', 'alphabetic'],
			default: 'numeric'
		},
		{ type: 'choice', name: 'length', options: ['4', '6', '8'], default: '6' },
		{ type: 'boolean', name: 'mask', default: false },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as PinInput from '@registry/ui/pin-input';
	import { type PinInputSize, type PinInputVariant } from '@registry/ui/pin-input';
	import type { PinInputType } from '@human-kit/ui/pin-input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let value = $state('');

	// The dash goes halfway: "48 – 91", "482 – 913", "4829 – 1307".
	const half = (values: Values) => Number(values.length) / 2;

	function code(values: Values) {
		const length = values.length !== '6' ? ` length={${values.length}}` : '';
		const split = ` split={${half(values)}}`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as PinInput from '$lib/components/ui/pin-input';

	let code = $state('');
</${'script'}>

<PinInput.Root aria-label="Verification code" bind:value={code}${length}${split}${props(values, controls, ['length'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<PinInput.Root
			aria-label="Verification code"
			bind:value
			variant={values.variant as PinInputVariant}
			size={values.size as PinInputSize}
			type={values.type as PinInputType}
			length={Number(values.length)}
			split={half(values)}
			mask={values.mask as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
