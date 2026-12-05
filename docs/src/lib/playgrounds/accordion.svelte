<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['single', 'multiple'],
			default: 'single'
		},
		{ type: 'boolean', name: 'disallowEmptySelection', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Accordion from '@registry/ui/accordion';
	import { type AccordionVariant } from '@registry/ui/accordion';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const rows = [
		{
			value: 'stimulation',
			title: 'Stimulation',
			text: 'Ten days of daily injections, with a scan every other day.'
		},
		{
			value: 'retrieval',
			title: 'Retrieval',
			text: 'A short procedure under sedation, about twenty minutes.'
		},
		{ value: 'transfer', title: 'Transfer', text: 'Scheduled once the embryos are ready.' }
	];

	function code(values: Values) {
		const items = rows
			.map(
				(row) => `	<Accordion.Item value="${row.value}">
		<Accordion.Trigger>${row.title}</Accordion.Trigger>
		<Accordion.Panel>${row.text}</Accordion.Panel>
	</Accordion.Item>`
			)
			.join('\n');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Accordion from '$lib/components/ui/accordion';
</${'script'}>

<Accordion.Root defaultValue={['stimulation']}${props(values, controls)}>
${items}
</Accordion.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- No key on the mode: going to `single` keeps the first open row and closes the rest. -->
		<Accordion.Root
			defaultValue={['stimulation']}
			variant={values.variant as AccordionVariant}
			selectionMode={values.selectionMode as 'single' | 'multiple'}
			disallowEmptySelection={values.disallowEmptySelection as boolean}
			disabled={values.disabled as boolean}
			class="w-full max-w-md"
		>
			{#each rows as row (row.value)}
				<Accordion.Item value={row.value}>
					<Accordion.Trigger>{row.title}</Accordion.Trigger>
					<Accordion.Panel>{row.text}</Accordion.Panel>
				</Accordion.Item>
			{/each}
		</Accordion.Root>
	{/snippet}
</Playground>
