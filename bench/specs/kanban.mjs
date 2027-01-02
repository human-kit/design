import { ns } from './_hk.mjs';

export default {
	copies: 5,
	interaction: {
		type: 'drag',
		target: { css: '[data-bench-probe="card"]' },
		by: { x: 260, y: 10 },
		result: { mutation: 'body' }
	},
	hk: {
		imports: [ns('Kanban', 'kanban')],
		script: `let columns = $state([
	{ id: 'referred', title: 'Referred', cards: [{ id: 'ramirez', name: 'Ana Ramírez' }, { id: 'ortega', name: 'Luis Ortega' }] },
	{ id: 'tests', title: 'Tests', cards: [{ id: 'castro', name: 'Marta Castro' }] },
	{ id: 'treatment', title: 'Treatment', cards: [{ id: 'pena', name: 'Julián Peña' }] },
	{ id: 'discharged', title: 'Discharged', cards: [] as { id: string; name: string }[] }
]);`,
		markup: `<Kanban.Root bind:columns>
	<Kanban.Board label="Patients {tick}">
		{#each columns as column (column.id)}
			<Kanban.Column id={column.id} label={column.title}>
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.name}>
						<span data-bench-probe="card">{card.name}</span>
						<Kanban.MoveTargets />
					</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
