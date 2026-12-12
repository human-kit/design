<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{ type: 'boolean', name: 'handle', title: 'Grip', default: true },
		{ type: 'boolean', name: 'moveTargets', title: 'Menu of moves', default: true },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Sortable from '@registry/ui/sortable';
	import { type SortableVariant } from '@registry/ui/sortable';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let steps = $state([
		{ id: 'check-in', title: 'Check in at reception' },
		{ id: 'blood', title: 'Blood draw' },
		{ id: 'ultrasound', title: 'Ultrasound' },
		{ id: 'consult', title: 'Consultation' }
	]);

	function code(values: Values) {
		// Each prop goes on the part that takes it; the grip and the menu are parts of a row.
		const root = props(values, controls, ['variant', 'handle', 'moveTargets']);
		const list = props(values, controls, ['handle', 'moveTargets', 'disabled']);
		const row = [
			values.handle ? '\t\t\t\t<Sortable.Handle />' : '',
			'\t\t\t\t{step.title}',
			values.moveTargets ? '\t\t\t\t<Sortable.MoveTargets />' : ''
		]
			.filter(Boolean)
			.join('\n');
		const list_ = steps.map((step) => `\t\t{ id: '${step.id}', title: '${step.title}' }`);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Sortable from '$lib/components/ui/sortable';

	let steps = $state([
${list_.join(',\n')}
	]);
</${'script'}>

<Sortable.Root${root}>
	<Sortable.List id="visit" label="Visit steps"${list} bind:items={steps}>
		{#each steps as step (step.id)}
			<Sortable.Item id={step.id} label={step.title}>
${row}
			</Sortable.Item>
		{/each}
	</Sortable.List>
</Sortable.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Sortable.Root class="w-64" disabled={values.disabled as boolean}>
			<Sortable.List
				id="visit"
				label="Visit steps"
				variant={values.variant as SortableVariant}
				bind:items={steps}
			>
				{#each steps as step (step.id)}
					<Sortable.Item id={step.id} label={step.title}>
						{#if values.handle}<Sortable.Handle />{/if}
						{step.title}
						{#if values.moveTargets}<Sortable.MoveTargets />{/if}
					</Sortable.Item>
				{/each}
			</Sortable.List>
		</Sortable.Root>
	{/snippet}
</Playground>
