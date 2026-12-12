<!--
	A fixture for the end-to-end tests and the screenshots of Sortable and Kanban, not a page of the
	docs: two connected lists and a board, each with its order printed, so a test reads the result
	of a drag, a keyboard move or a menu move.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Sortable from '@registry/ui/sortable';
	import * as Kanban from '@registry/ui/kanban';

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
		{ id: 'consult', label: 'In consultation', items: [{ id: 'pena', name: 'Julián Peña' }] },
		{ id: 'done', label: 'Seen', items: [] as { id: string; name: string }[] }
	]);

	let columns = $state([
		{
			id: 'referred',
			title: 'Referred',
			cards: [
				{ id: 'rojas', name: 'Sofía Rojas' },
				{ id: 'gomez', name: 'Pedro Gómez' }
			]
		},
		{ id: 'tests', title: 'Tests', maxCards: 2, cards: [{ id: 'diaz', name: 'Laura Díaz' }] },
		{ id: 'treatment', title: 'Treatment', cards: [] as { id: string; name: string }[] },
		{
			id: 'archive',
			title: 'Archive',
			locked: true,
			cards: [{ id: 'vega', name: 'Tomás Vega' }]
		}
	]);

	const listOrder = $derived(
		lists.map((list) => `${list.id}:${list.items.map((item) => item.id).join(',')}`).join(' ')
	);
	const boardOrder = $derived(
		columns
			.map((column) => `${column.id}:${column.cards.map((card) => card.id).join(',')}`)
			.join(' ')
	);

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col gap-8 p-8" data-hydrated={hydrated || undefined}>
	<section data-testid="sortable" class="flex flex-col gap-3">
		<Sortable.Root class="grid w-full max-w-3xl grid-cols-3 gap-4">
			{#each lists as list (list.id)}
				<div class="flex flex-col gap-1.5">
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
				</div>
			{/each}
		</Sortable.Root>
		<output data-testid="list-order" class="text-caption text-ink-subtle font-mono"
			>{listOrder}</output
		>
	</section>

	<section data-testid="kanban" class="flex flex-col gap-3">
		<Kanban.Root bind:columns>
			<Kanban.Board label="Patients">
				{#each columns as column (column.id)}
					<Kanban.Column
						id={column.id}
						label={column.title}
						maxCards={column.maxCards}
						locked={column.locked}
					>
						{#each column.cards as card (card.id)}
							<Kanban.Card id={card.id} label={card.name}>
								{card.name}
								<Kanban.MoveTargets />
							</Kanban.Card>
						{/each}
					</Kanban.Column>
				{/each}
			</Kanban.Board>
		</Kanban.Root>
		<output data-testid="board-order" class="text-caption text-ink-subtle font-mono"
			>{boardOrder}</output
		>
	</section>
</main>
