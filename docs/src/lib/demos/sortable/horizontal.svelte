<script lang="ts">
	import * as Sortable from '@registry/ui/sortable';

	let columns = $state([
		{ id: 'name', label: 'Patient' },
		{ id: 'doctor', label: 'Doctor' },
		{ id: 'clinic', label: 'Clinic' },
		{ id: 'cycle', label: 'Cycle day' }
	]);
</script>

<!-- A row with no grip: the whole item starts a drag, and the arrows move it left and right. -->
<Sortable.Root>
	<Sortable.List
		id="columns"
		label="Table columns"
		orientation="horizontal"
		variant="ghost"
		bind:items={columns}
	>
		{#each columns as column (column.id)}
			<Sortable.Item id={column.id}>{column.label}</Sortable.Item>
		{/each}
	</Sortable.List>
</Sortable.Root>
