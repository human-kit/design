<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	type Patient = { id: number; name: string };

	const server: Patient[] = [
		{ id: 1, name: 'Agustina Molina' },
		{ id: 2, name: 'Bruno Acosta' },
		{ id: 3, name: 'Camila Ríos' },
		{ id: 4, name: 'Federico Luna' },
		{ id: 5, name: 'Micaela Suárez' },
		{ id: 6, name: 'Tomás Giménez' }
	];

	let patients = $state(server);
	let pending = $state(false);
	let request: ReturnType<typeof setTimeout>;

	// Stands in for a request. A new text drops the answer to the one before.
	function search(text: string) {
		pending = true;
		clearTimeout(request);
		request = setTimeout(() => {
			const words = text.trim().toLowerCase();
			patients = server.filter(({ name }) => name.toLowerCase().includes(words));
			pending = false;
		}, 400);
	}

	$effect(() => () => clearTimeout(request));
</script>

<!-- `filter={null}`: the rows come filtered already, so the list shows each one it gets. -->
<Combobox.Root
	class="w-64"
	aria-label="Patient"
	placeholder="Search a patient"
	filter={null}
	{pending}
	emptyText={pending ? 'Searching…' : 'No patients match'}
	onInputChange={search}
>
	{#each patients as patient (patient.id)}
		<Combobox.Item id={patient.id}>{patient.name}</Combobox.Item>
	{/each}
</Combobox.Root>
