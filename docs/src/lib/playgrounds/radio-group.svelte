<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['horizontal'];

	// The set alone: its question and its error are a `Field`'s, shown in the examples below.
	const controls: Control[] = [
		{
			type: 'choice',
			name: 'orientation',
			options: ['vertical', 'horizontal'],
			default: 'vertical'
		},
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'required', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as RadioGroup from '@registry/ui/radio-group';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let payment = $state('insurer');

	function code(values: Values) {
		const rest = props(values, controls);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as RadioGroup from '$lib/components/ui/radio-group';

	let payment = $state('insurer');
</${'script'}>

<RadioGroup.Root aria-label="Who pays the visit" bind:value={payment}${rest}>
	<RadioGroup.Item value="patient" label="The patient" />
	<RadioGroup.Item value="insurer" label="The insurer" />
	<RadioGroup.Item value="clinic" label="The clinic" />
</RadioGroup.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<RadioGroup.Root
			aria-label="Who pays the visit"
			bind:value={payment}
			orientation={values.orientation as 'vertical' | 'horizontal'}
			invalid={values.invalid as boolean}
			required={values.required as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		>
			<RadioGroup.Item value="patient" label="The patient" />
			<RadioGroup.Item value="insurer" label="The insurer" />
			<RadioGroup.Item value="clinic" label="The clinic" />
		</RadioGroup.Root>
	{/snippet}
</Playground>
