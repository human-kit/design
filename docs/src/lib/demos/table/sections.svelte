<script lang="ts">
	import * as Table from '@registry/ui/table';

	const days = [
		{
			day: 'Monday 24',
			visits: [
				{ id: 'v1', time: '08:30', patient: 'Ana Gómez', kind: 'Scan' },
				{ id: 'v2', time: '10:00', patient: 'Lucía Pérez', kind: 'Consultation' }
			]
		},
		{
			day: 'Tuesday 25',
			visits: [{ id: 'v3', time: '09:15', patient: 'Marta Díaz', kind: 'Retrieval' }]
		}
	];

	const total = days.reduce((sum, { visits }) => sum + visits.length, 0);
</script>

<Table.Root aria-label="Visits this week" frameClass="max-w-xl">
	<Table.Header>
		<Table.Row>
			<Table.Head id="time">Time</Table.Head>
			<Table.Head id="patient" rowHeader>Patient</Table.Head>
			<Table.Head id="kind">Visit</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each days as { day, visits } (day)}
			<Table.SectionRow id={day}>{day}</Table.SectionRow>
			{#each visits as visit (visit.id)}
				<Table.Row id={visit.id}>
					<Table.Cell class="text-ink-muted tabular-nums">{visit.time}</Table.Cell>
					<Table.Cell>{visit.patient}</Table.Cell>
					<Table.Cell class="text-ink-muted">{visit.kind}</Table.Cell>
				</Table.Row>
			{/each}
		{/each}
	</Table.Body>
	<Table.Footer>
		<Table.Row>
			<Table.Cell>Total</Table.Cell>
			<Table.Cell></Table.Cell>
			<Table.Cell class="tabular-nums">{total} visits</Table.Cell>
		</Table.Row>
	</Table.Footer>
</Table.Root>
