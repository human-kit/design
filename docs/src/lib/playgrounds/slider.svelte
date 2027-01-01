<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'text', name: 'label', default: 'Weight' },
		{ type: 'boolean', name: 'showValue', default: true, own: true },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Slider from '@registry/ui/slider';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let weight = $state(72);

	function code(values: Values) {
		const label = values.label ? ` label="${values.label}"` : ' aria-label="Weight"';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Slider from '$lib/components/ui/slider';

	let weight = $state(72);
</${'script'}>

<Slider.Root${label}${props(values, controls, ['label'])}
	bind:value={weight}
	min={30}
	max={150}
	formatOptions={{ style: 'unit', unit: 'kilogram' }}
/>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Slider.Root
			class="w-72"
			label={(values.label as string) || undefined}
			aria-label={values.label ? undefined : 'Weight'}
			showValue={values.showValue as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
			bind:value={weight}
			min={30}
			max={150}
			formatOptions={{ style: 'unit', unit: 'kilogram' }}
		/>
	{/snippet}
</Playground>
