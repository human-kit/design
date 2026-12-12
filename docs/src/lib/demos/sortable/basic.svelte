<script lang="ts">
	import * as Sortable from '@registry/ui/sortable';

	let steps = $state([
		{ id: 'check-in', title: 'Check in at reception' },
		{ id: 'blood', title: 'Blood draw' },
		{ id: 'ultrasound', title: 'Ultrasound' },
		{ id: 'consult', title: 'Consultation' }
	]);
</script>

<Sortable.Root class="w-64">
	<Sortable.List id="visit" label="Visit steps" bind:items={steps}>
		{#each steps as step (step.id)}
			<Sortable.Item id={step.id} label={step.title}>
				<Sortable.Handle />
				{step.title}
				<Sortable.MoveTargets />
			</Sortable.Item>
		{/each}
	</Sortable.List>
</Sortable.Root>
