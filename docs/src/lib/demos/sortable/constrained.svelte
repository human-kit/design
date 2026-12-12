<script lang="ts">
	import * as Sortable from '@registry/ui/sortable';

	let pool = $state([
		{ id: 'monday', title: 'Monday, 8:00' },
		{ id: 'tuesday', title: 'Tuesday, 10:30' },
		{ id: 'thursday', title: 'Thursday, 15:00' }
	]);
	let chosen = $state([{ id: 'friday', title: 'Friday, 9:00' }]);
</script>

<!--
	The right list holds two rows at most: full, it takes no more, and its menu shows the move
	disabled. The first row of the left list is booked and stays where it is.
-->
<Sortable.Root class="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
	<section class="flex flex-col gap-1.5">
		<h3 class="text-small text-ink-muted px-1 font-medium">Open slots</h3>
		<Sortable.List id="pool" label="Open slots" variant="filled" bind:items={pool}>
			{#each pool as slot, index (slot.id)}
				<Sortable.Item id={slot.id} label={slot.title} disabled={index === 0}>
					<Sortable.Handle />
					{slot.title}
					<Sortable.MoveTargets />
				</Sortable.Item>
			{/each}
		</Sortable.List>
	</section>
	<section class="flex flex-col gap-1.5">
		<h3 class="text-small text-ink-muted px-1 font-medium">Preferred, two at most</h3>
		<Sortable.List
			id="chosen"
			label="Preferred slots"
			variant="filled"
			maxItems={2}
			emptyText="Drag a slot here"
			bind:items={chosen}
		>
			{#each chosen as slot (slot.id)}
				<Sortable.Item id={slot.id} label={slot.title}>
					<Sortable.Handle />
					{slot.title}
					<Sortable.MoveTargets />
				</Sortable.Item>
			{/each}
		</Sortable.List>
	</section>
</Sortable.Root>
