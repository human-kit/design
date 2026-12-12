<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'boolean', name: 'moveTargets', title: 'Menu of moves', default: true },
		{ type: 'boolean', name: 'limit', title: 'Limit on Tests', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Kanban from '@registry/ui/kanban';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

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
		{
			id: 'discharged',
			title: 'Discharged',
			cards: [] as { id: string; name: string; note: string }[]
		}
	]);

	function code(values: Values) {
		const root = values.disabled ? ' disabled' : '';
		const limit = values.limit ? `\n\t\t\t\tmaxCards={column.id === 'tests' ? 2 : undefined}` : '';
		const column = values.limit
			? `<Kanban.Column\n\t\t\t\tid={column.id}\n\t\t\t\tlabel={column.title}${limit}\n\t\t\t>`
			: '<Kanban.Column id={column.id} label={column.title}>';
		const menu = values.moveTargets ? '\n\t\t\t\t\t\t<Kanban.MoveTargets />' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Kanban from '$lib/components/ui/kanban';

	let columns = $state([
		{ id: 'referred', title: 'Referred', cards: [{ id: 'ramirez', name: 'Ana Ramírez' }] },
		{ id: 'tests', title: 'Tests', cards: [{ id: 'castro', name: 'Marta Castro' }] },
		{ id: 'treatment', title: 'Treatment', cards: [] }
	]);
</${'script'}>

<Kanban.Root bind:columns${root}>
	<Kanban.Board label="Patients">
		{#each columns as column (column.id)}
			${column}
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.name}>
						{card.name}${menu}
					</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Kanban.Root bind:columns disabled={values.disabled as boolean} class="w-full min-w-0">
			<Kanban.Board label="Patients">
				{#each columns as column (column.id)}
					<Kanban.Column
						id={column.id}
						label={column.title}
						maxCards={values.limit && column.id === 'tests' ? 2 : undefined}
					>
						{#each column.cards as card (card.id)}
							<Kanban.Card id={card.id} label={card.name}>
								<span class="font-medium">{card.name}</span>
								<span class="text-small text-ink-muted">{card.note}</span>
								{#if values.moveTargets}<Kanban.MoveTargets />{/if}
							</Kanban.Card>
						{/each}
					</Kanban.Column>
				{/each}
			</Kanban.Board>
		</Kanban.Root>
	{/snippet}
</Playground>
