<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';

	const patients = [
		'Ana María Ruiz',
		'Julián Ortega',
		'Lucía Fernández',
		'Pedro Gómez',
		'Sara Díaz'
	];

	let query = $state('');
	let results = $state<string[]>(patients);

	// Stands in for a request: the server answers with the rows that match, a moment later.
	$effect(() => {
		const words = query.trim().toLowerCase();
		const timer = setTimeout(() => {
			results = patients.filter((name) => name.toLowerCase().includes(words));
		}, 250);
		return () => clearTimeout(timer);
	});
</script>

<div class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
	<!-- `filter={null}`: the rows come filtered already, so the list shows each one it gets. -->
	<Autocomplete.Root filter={null} bind:inputValue={query}>
		<Autocomplete.Input aria-label="Search patients" placeholder="Search patients…" />
		<Autocomplete.List aria-label="Patients">
			{#each results as name (name)}
				<Autocomplete.Item id={name}>{name}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No patients match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Root>
</div>
