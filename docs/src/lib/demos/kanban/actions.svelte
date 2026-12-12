<script lang="ts">
	import * as Kanban from '@registry/ui/kanban';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as Menu from '@registry/ui/menu';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';

	let columns = $state([
		{
			id: 'today',
			title: 'Today',
			cards: [
				{ id: 'call', title: 'Call the lab', done: false },
				{ id: 'sign', title: 'Sign the referrals', done: true }
			]
		},
		{
			id: 'week',
			title: 'This week',
			cards: [{ id: 'order', title: 'Order supplies', done: false }]
		}
	]);
</script>

<!--
	Each card holds a checkbox, a click of its own, thus only its grip starts a drag. The controls
	of a column sit beside its header, not in it: the header is the column's grip.
-->
<Kanban.Root bind:columns>
	<Kanban.Board label="Tasks">
		{#each columns as column (column.id)}
			<Kanban.Column id={column.id} label={column.title}>
				{#snippet actions()}
					<Menu.Root>
						<Menu.Trigger variant="ghost" size="icon-sm" aria-label="{column.title} options">
							<Ellipsis aria-hidden="true" />
						</Menu.Trigger>
						<Menu.Content placement="bottom-end">
							<Menu.Item onAction={() => (column.cards = [])}>Clear the column</Menu.Item>
						</Menu.Content>
					</Menu.Root>
				{/snippet}
				{#each column.cards as card (card.id)}
					<Kanban.Card id={card.id} label={card.title} class="flex-row items-center gap-1 ps-1">
						<Kanban.CardHandle />
						<Checkbox.Root bind:checked={card.done} label={card.title} />
					</Kanban.Card>
				{/each}
			</Kanban.Column>
		{/each}
	</Kanban.Board>
</Kanban.Root>
