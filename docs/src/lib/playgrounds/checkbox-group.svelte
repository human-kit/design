<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	// The set alone: its question and its error are a `Field`'s, shown in the examples below.
	const controls: Control[] = [
		{
			type: 'choice',
			name: 'orientation',
			options: ['vertical', 'horizontal'],
			default: 'vertical'
		},
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'required', default: false },
		{ type: 'boolean', name: 'disabled', default: false },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
	import * as CheckboxGroup from '@registry/ui/checkbox-group';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const tests = [
		{ value: 'hiv', label: 'HIV' },
		{ value: 'hepatitis-b', label: 'Hepatitis B' },
		{ value: 'hepatitis-c', label: 'Hepatitis C' },
		{ value: 'syphilis', label: 'Syphilis' }
	];

	let value = $state<string[]>(['hiv']);

	function code(values: Values) {
		const rest = props(values, controls);
		const boxes = tests
			.map((test) => `\t<Checkbox.Root value="${test.value}" label="${test.label}" />`)
			.join('\n');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Checkbox from '$lib/components/ui/checkbox';
	import * as CheckboxGroup from '$lib/components/ui/checkbox-group';

	let tests = $state<string[]>(['hiv']);
</${'script'}>

<CheckboxGroup.Root aria-label="Screening tests" bind:value={tests}${rest}>
${boxes}
</CheckboxGroup.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<CheckboxGroup.Root
			aria-label="Screening tests"
			orientation={values.orientation as 'vertical' | 'horizontal'}
			invalid={values.invalid as boolean}
			required={values.required as boolean}
			disabled={values.disabled as boolean}
			readonly={values.readonly as boolean}
			bind:value
		>
			{#each tests as test (test.value)}
				<Checkbox.Root value={test.value} label={test.label} />
			{/each}
		</CheckboxGroup.Root>
	{/snippet}
</Playground>
