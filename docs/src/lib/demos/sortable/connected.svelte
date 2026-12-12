<script lang="ts">
	import * as Sortable from '@registry/ui/sortable';

	let lists = $state([
		{
			id: 'waiting',
			label: 'Waiting room',
			items: [
				{ id: 'ramirez', name: 'Ana Ramírez' },
				{ id: 'ortega', name: 'Luis Ortega' },
				{ id: 'castro', name: 'Marta Castro' }
			]
		},
		{
			id: 'consult',
			label: 'In consultation',
			items: [{ id: 'pena', name: 'Julián Peña' }]
		}
	]);
</script>

<!-- One root around both lists: a row goes from one to the other, by a drag or from its menu. -->
<Sortable.Root class="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
	{#each lists as list (list.id)}
		<section class="flex flex-col gap-1.5">
			<h3 class="text-small text-ink-muted px-1 font-medium">{list.label}</h3>
			<Sortable.List id={list.id} label={list.label} bind:items={list.items}>
				{#each list.items as patient (patient.id)}
					<Sortable.Item id={patient.id} label={patient.name}>
						<Sortable.Handle />
						{patient.name}
						<Sortable.MoveTargets />
					</Sortable.Item>
				{/each}
			</Sortable.List>
		</section>
	{/each}
</Sortable.Root>
