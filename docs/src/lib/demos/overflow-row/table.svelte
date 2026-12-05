<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as OverflowRow from '@registry/ui/overflow-row';
	import * as Table from '@registry/ui/table';

	const patients = [
		{ id: 'p1', name: 'Ana Gómez', cycle: 12, plan: ['IVF', 'ICSI', 'PGT-A', 'Frozen transfer'] },
		{ id: 'p2', name: 'Lucía Pérez', cycle: 3, plan: ['Egg freezing'] },
		{
			id: 'p3',
			name: 'Marta Díaz',
			cycle: 21,
			plan: ['Donor eggs', 'IVF', 'Frozen transfer', 'Luteal support', 'Second cycle']
		},
		{ id: 'p4', name: 'Sofía Romero', cycle: 8, plan: ['IUI', 'Ovulation induction'] }
	];

	// The columns register after the server writes the <table>, so it cannot sum their widths
	// and stretches to the frame: given here, the server's table is as wide as the browser's.
	const WIDTHS = { name: 160, plan: 240, cycle: 96 };
</script>

<!-- The row measures its cell: drag the grip of the Treatments column and the badges fold into
	the chip, or come back out of it. The fixed layout holds the columns to their widths before
	the page runs: in the server's paint the row would otherwise widen its cell by every badge. -->
<Table.Root
	aria-label="Patients and their treatments"
	frameClass="max-w-xl"
	class="table-fixed"
	defaultColumnWidths={Object.entries(WIDTHS)}
>
	<Table.Header>
		<Table.Row>
			<Table.Head id="name" rowHeader width={WIDTHS.name}>Patient</Table.Head>
			<Table.Head id="plan" resizable defaultWidth={WIDTHS.plan} minWidth={140} maxWidth={420}
				>Treatments</Table.Head
			>
			<Table.Head id="cycle" width={WIDTHS.cycle} class="text-end">Cycle day</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each patients as patient (patient.id)}
			<Table.Row id={patient.id}>
				<Table.Cell>{patient.name}</Table.Cell>
				<Table.Cell>
					<OverflowRow.Root items={patient.plan} getKey={(tag) => tag} getLabel={(tag) => tag}>
						{#snippet children({ item })}
							<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
						{/snippet}
					</OverflowRow.Root>
				</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
