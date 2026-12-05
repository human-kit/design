<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'layout',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{ type: 'boolean', name: 'divided', default: false }
	];
</script>

<script lang="ts">
	import * as DescriptionList from '@registry/ui/description-list';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const facts = [
		{ term: 'Patient', details: 'María Fernanda Ruiz' },
		{ term: 'Date of birth', details: '12 March 1988' },
		{ term: 'Treatment', details: 'Frozen embryo transfer' },
		{ term: 'Doctor', details: 'Dr. Ana Ramírez' }
	];

	function code(values: Values) {
		const items = facts
			.map(
				(fact) => `
	<DescriptionList.Item>
		<DescriptionList.Term>${fact.term}</DescriptionList.Term>
		<DescriptionList.Details>${fact.details}</DescriptionList.Details>
	</DescriptionList.Item>`
			)
			.join('');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as DescriptionList from '$lib/components/ui/description-list';
</${'script'}>

<DescriptionList.Root${props(values, controls)}>${items}
</DescriptionList.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<DescriptionList.Root
			class="w-full max-w-md"
			layout={values.layout as DescriptionList.DescriptionListLayout}
			divided={values.divided as boolean}
		>
			{#each facts as fact (fact.term)}
				<DescriptionList.Item>
					<DescriptionList.Term>{fact.term}</DescriptionList.Term>
					<DescriptionList.Details>{fact.details}</DescriptionList.Details>
				</DescriptionList.Item>
			{/each}
		</DescriptionList.Root>
	{/snippet}
</Playground>
