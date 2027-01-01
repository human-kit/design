<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['outline', 'filled'], default: 'outline' },
		{
			type: 'choice',
			name: 'orientation',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{
			type: 'choice',
			name: 'current',
			options: ['0', '1', '2', '3', '4'],
			default: '2',
			own: true,
			arrows: true,
			labels: { '0': 'First', '1': 'Second', '2': 'Third', '3': 'Fourth', '4': 'All done' }
		}
	];

	const STEPS = ['Stimulation', 'Retrieval', 'Fertilisation', 'Transfer'];
</script>

<script lang="ts">
	import * as Stepper from '@registry/ui/stepper';
	import { type StepperOrientation, type StepperVariant } from '@registry/ui/stepper';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const steps = STEPS.map((label) => ({ label }));

	function code(values: Values) {
		const list = STEPS.map((label) => `\t\t{ label: '${label}' }`).join(',\n');
		// `current` is a number, which the shared printer would quote.
		const current = values.current === '0' ? '' : ` current={${values.current}}`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Stepper from '$lib/components/ui/stepper';

	const steps = [
${list}
	];
</${'script'}>

<Stepper.Root {steps}${current}${props(values, controls, ['current'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Stepper.Root
			class={values.orientation === 'vertical' ? 'w-56' : 'w-xl max-w-full'}
			{steps}
			current={Number(values.current)}
			variant={values.variant as StepperVariant}
			orientation={values.orientation as StepperOrientation}
		/>
	{/snippet}
</Playground>
