<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as Table from '@registry/ui/table';
	import { tableStyles, type TableSortDescriptor } from '@registry/ui/table';

	const cycles = [
		{ id: 'c1', patient: 'Ana María Gómez', doctor: 'Dr. Ruiz', day: 8, stage: 'Stimulation' },
		{ id: 'c2', patient: 'Lucía Pérez', doctor: 'Dr. Vega', day: 19, stage: 'Transfer' },
		{ id: 'c3', patient: 'Marta Díaz Ocampo', doctor: 'Dr. Ruiz', day: 27, stage: 'Beta pending' }
	];

	let sort = $state.raw<TableSortDescriptor | undefined>({
		column: 'day',
		direction: 'ascending'
	});
	const rows = $derived.by(() => {
		if (!sort) return cycles;
		const key = sort.column as keyof (typeof cycles)[number];
		const sign = sort.direction === 'ascending' ? 1 : -1;
		return [...cycles].sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
	});
</script>

<!-- Each row is a card while the table's frame is narrow, and a line of columns once it is wide. -->
<Table.Root
	aria-label="Cycles this week"
	stack="narrow"
	selectionMode="multiple"
	bind:sortDescriptor={sort}
	frameClass="max-w-xl"
>
	<Table.Header>
		<Table.Row>
			<Table.Head id="select" width={40} class={tableStyles.check()}><Table.Checkbox /></Table.Head>
			<Table.Head id="patient" rowHeader sortable>Patient</Table.Head>
			<Table.Head id="doctor" sortable>Doctor</Table.Head>
			<Table.Head id="day" sortable class="text-end">Cycle day</Table.Head>
			<Table.Head id="stage">Stage</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each rows as cycle (cycle.id)}
			<Table.Row id={cycle.id} textValue={cycle.patient}>
				<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>
				<Table.Cell>{cycle.patient}</Table.Cell>
				<Table.Cell class="text-ink-muted">{cycle.doctor}</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{cycle.day}</Table.Cell>
				<Table.Cell><Badge.Root tone="blue">{cycle.stage}</Badge.Root></Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
