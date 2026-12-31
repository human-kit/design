<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Combobox from '@registry/ui/combobox';

	const doctors = [
		{ id: 'fernandez', name: 'Lucía Fernández', area: 'Fertility' },
		{ id: 'sosa', name: 'Martín Sosa', area: 'Andrology' },
		{ id: 'pereyra', name: 'Carla Pereyra', area: 'Genetics' },
		{ id: 'quiroga', name: 'Diego Quiroga', area: 'Ultrasound' },
		{ id: 'ledesma', name: 'Julieta Ledesma', area: 'Embryology' }
	];

	let team = $state<string | number | null | (string | number)[]>(['fernandez', 'sosa']);
</script>

<Combobox.Root
	class="w-80 max-w-full"
	aria-label="Care team"
	placeholder="Add a doctor"
	selectionMode="multiple"
	items={doctors}
	bind:value={team}
>
	{#snippet tag({ label })}
		<Avatar.Root name={label} size="sm" decorative />{label}
	{/snippet}
	{#each doctors as doctor (doctor.id)}
		<!-- `textValue` is what the filter reads and the chip says: the name, without the area. -->
		<Combobox.Item id={doctor.id} textValue={doctor.name}>
			{doctor.name} <span class="text-ink-muted">{doctor.area}</span>
		</Combobox.Item>
	{/each}
</Combobox.Root>
