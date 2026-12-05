<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';

	const team = ['Ana María Ruiz', 'Julián Ortega', 'Lucía Fernández', 'Pedro Gómez', 'Sara Díaz'];
</script>

<Avatar.Group max={3} aria-label="Care team">
	{#each team as name (name)}
		<Avatar.Root {name} />
	{/each}
</Avatar.Group>
