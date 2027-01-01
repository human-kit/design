<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['single', 'multiple'],
			default: 'single'
		},
		{ type: 'text', name: 'placeholder', default: 'Search tests…' },
		{ type: 'boolean', name: 'autoHighlight', default: true },
		{ type: 'boolean', name: 'disabled', default: false },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const tests = [
		'Blood count',
		'Blood glucose',
		'Cholesterol',
		'Ferritin',
		'Hemoglobin A1c',
		'Liver panel',
		'Thyroid panel',
		'Vitamin D'
	];

	function code(values: Values) {
		const root = props(values, controls, ['selectionMode', 'placeholder']);
		const list = props(values, controls, ['placeholder', 'autoHighlight', 'disabled', 'readonly']);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Autocomplete from '$lib/components/ui/autocomplete';

	const tests = [${tests.map((test) => `'${test}'`).join(', ')}];
</${'script'}>

<div class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
	<Autocomplete.Root${root}>
		<Autocomplete.Input aria-label="Search tests" placeholder="${values.placeholder}" />
		<Autocomplete.List aria-label="Tests"${list}>
			{#each tests as test (test)}
				<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No tests match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Root>
</div>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- It has no card of its own: here a card holds it, as a panel or a popover would. -->
		<div class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
			<!-- Keyed on the mode: the list reads it once for how a press acts, and keeps extra rows. -->
			{#key values.selectionMode}
				<Autocomplete.Root
					autoHighlight={values.autoHighlight as boolean}
					disabled={values.disabled as boolean}
					readonly={values.readonly as boolean}
				>
					<Autocomplete.Input
						aria-label="Search tests"
						placeholder={values.placeholder as string}
					/>
					<Autocomplete.List
						aria-label="Tests"
						selectionMode={values.selectionMode as 'single' | 'multiple'}
					>
						{#each tests as test (test)}
							<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
						{/each}
						<Autocomplete.Empty>No tests match</Autocomplete.Empty>
					</Autocomplete.List>
				</Autocomplete.Root>
			{/key}
		</div>
	{/snippet}
</Playground>
