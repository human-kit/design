<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{
			type: 'choice',
			name: 'precision',
			options: ['1', '0.5'],
			default: '1',
			labels: { '1': 'Whole', '0.5': 'Half' }
		},
		{ type: 'text', name: 'label', default: 'How was the visit?' },
		{ type: 'boolean', name: 'showValue', default: true, own: true },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Rating from '@registry/ui/rating';
	import { type RatingSize } from '@registry/ui/rating';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let score = $state(4);

	function code(values: Values) {
		const name = values.label ? ` label="${values.label}"` : ' aria-label="Visit score"';
		const precision = values.precision !== '1' ? ` precision={${values.precision}}` : '';
		// The panel starts with the value shown, the component without it: written by hand.
		const showValue = values.showValue ? ' showValue' : '';
		const rest = props(values, controls, ['label', 'precision', 'showValue']);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Rating from '$lib/components/ui/rating';

	let score = $state(4);
</${'script'}>

<Rating.Root${name} bind:value={score}${precision}${showValue}${rest} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Rating.Root
			label={(values.label as string) || undefined}
			aria-label={values.label ? undefined : 'Visit score'}
			bind:value={score}
			size={values.size as RatingSize}
			precision={Number(values.precision)}
			showValue={values.showValue as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
