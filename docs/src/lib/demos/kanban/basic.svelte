<script lang="ts">
	import * as Kanban from '@registry/ui/kanban';

	let columns = $state([
		{
			id: 'referred',
			title: 'Referred',
			cards: [
				{ id: 'ramirez', name: 'Ana Ramírez', note: 'First visit' },
				{ id: 'ortega', name: 'Luis Ortega', note: 'Second opinion' }
			]
		},
		{
			id: 'tests',
			title: 'Tests',
			cards: [{ id: 'castro', name: 'Marta Castro', note: 'Blood panel' }]
		},
		{
			id: 'treatment',
			title: 'Treatment',
			cards: [{ id: 'pena', name: 'Julián Peña', note: 'Cycle day 4' }]
		},
		{ id: 'discharged', title: 'Discharged', cards: [] }
	]);
</script>

<Kanban.Root bind:columns>
	<Kanban.Board label="Patients">
		{#each columns as column (column.id)}
			<Kanban.Column id={column.id} label={column.title}>
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.name}>
						<span class="font-medium">{card.name}</span>
						<span class="text-small text-ink-muted">{card.note}</span>
						<Kanban.MoveTargets />
					</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>
