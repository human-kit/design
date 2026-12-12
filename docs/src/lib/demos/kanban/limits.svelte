<script lang="ts">
	import * as Kanban from '@registry/ui/kanban';

	type Column = {
		id: string;
		title: string;
		maxCards?: number;
		locked?: boolean;
		cards: { id: string; title: string }[];
	};

	let columns: Column[] = $state([
		{
			id: 'backlog',
			title: 'Backlog',
			cards: [
				{ id: 'consent', title: 'Update the consent form' },
				{ id: 'reminders', title: 'Text reminders' }
			]
		},
		{
			id: 'doing',
			title: 'In progress',
			maxCards: 2,
			cards: [
				{ id: 'billing', title: 'Monthly billing' },
				{ id: 'labs', title: 'Import lab results' }
			]
		},
		{
			id: 'archive',
			title: 'Archive',
			locked: true,
			cards: [{ id: 'v1', title: 'Patient portal, version 1' }]
		}
	]);
</script>

<!--
	"In progress" holds two cards at most: full, its count turns to the warning tone and it takes
	no card. "Archive" is locked: it does not move, and neither do its cards.
-->
<Kanban.Root bind:columns>
	<Kanban.Board label="Projects">
		{#each columns as column (column.id)}
			<Kanban.Column
				id={column.id}
				label={column.title}
				maxCards={column.maxCards}
				locked={column.locked}
			>
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.title}>{card.title}</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>
