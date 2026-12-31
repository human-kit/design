<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const doctors = [
		{ id: 'fernandez', name: 'Dr. Lucía Fernández' },
		{ id: 'sosa', name: 'Dr. Martín Sosa' },
		{ id: 'pereyra', name: 'Dr. Carla Pereyra' },
		{ id: 'quiroga', name: 'Dr. Diego Quiroga' },
		{ id: 'ledesma', name: 'Dr. Julieta Ledesma' }
	];

	let value = $state<string | number | null | (string | number)[]>(null);
</script>

<Combobox.Root class="w-64" aria-label="Doctor" placeholder="Search a doctor" bind:value>
	{#each doctors as doctor (doctor.id)}
		<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
	{/each}
</Combobox.Root>
