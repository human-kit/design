import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'drag',
		target: { role: 'button', name: 'Blood draw' },
		exact: false,
		by: { x: 0, y: 90 },
		result: { mutation: 'body' }
	},
	hk: {
		imports: [ns('Sortable', 'sortable')],
		script: `let steps = $state([
	{ id: 'check-in', title: 'Check in at reception' },
	{ id: 'blood', title: 'Blood draw' },
	{ id: 'ultrasound', title: 'Ultrasound' },
	{ id: 'consult', title: 'Consultation' }
]);`,
		markup: `<Sortable.Root class="w-64">
	<Sortable.List id="visit-{uid}" label="Visit steps {tick}" bind:items={steps}>
		{#each steps as step (step.id)}
			<Sortable.Item id={step.id} label={step.title}>
				<Sortable.Handle />
				{step.title}
				<Sortable.MoveTargets />
			</Sortable.Item>
		{/each}
	</Sortable.List>
</Sortable.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
