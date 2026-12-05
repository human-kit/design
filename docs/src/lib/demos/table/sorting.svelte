<script lang="ts">
	import * as Table from '@registry/ui/table';
	import type { TableSortDescriptor } from '@registry/ui/table';

	const patients = [
		{ id: 'p1', name: 'Ana Gómez', doctor: 'Dr. Ruiz', cycle: 12, embryos: 4 },
		{ id: 'p2', name: 'Lucía Pérez', doctor: 'Dr. Vega', cycle: 3, embryos: 0 },
		{ id: 'p3', name: 'Marta Díaz', doctor: 'Dr. Ruiz', cycle: 21, embryos: 2 },
		{ id: 'p4', name: 'Sofía Romero', doctor: 'Dr. Luna', cycle: 8, embryos: 6 }
	];

	// Raw: the table compares the descriptor it was given with the one it holds.
	let sort = $state.raw<TableSortDescriptor | undefined>({
		column: 'cycle',
		direction: 'descending'
	});

	const rows = $derived.by(() => {
		if (!sort) return patients;
		const key = sort.column as keyof (typeof patients)[number];
		const sign = sort.direction === 'ascending' ? 1 : -1;
		return [...patients].sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
	});
</script>

<Table.Root aria-label="Patients" bind:sortDescriptor={sort} frameClass="max-w-lg">
	<Table.Header>
		<Table.Row>
			<Table.Head id="name" rowHeader sortable>Patient</Table.Head>
			<Table.Head id="doctor" sortable>Doctor</Table.Head>
			<Table.Head id="cycle" sortable class="text-end">Cycle day</Table.Head>
			<Table.Head id="embryos" sortable class="text-end">Embryos</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each rows as patient (patient.id)}
			<Table.Row id={patient.id}>
				<Table.Cell>{patient.name}</Table.Cell>
				<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{patient.embryos}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
