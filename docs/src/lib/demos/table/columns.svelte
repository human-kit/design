<script lang="ts">
	import Columns3 from '@lucide/svelte/icons/columns-3';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as CheckboxGroup from '@registry/ui/checkbox-group';
	import * as Popover from '@registry/ui/popover';
	import * as Table from '@registry/ui/table';

	const COLUMNS = [
		{ id: 'doctor', label: 'Doctor' },
		{ id: 'stage', label: 'Stage' },
		{ id: 'cycle', label: 'Cycle day' }
	];
	const patients = [
		{ id: 'p1', name: 'Ana Gómez', doctor: 'Dr. Ruiz', stage: 'Stimulation', cycle: 8 },
		{ id: 'p2', name: 'Lucía Pérez', doctor: 'Dr. Vega', stage: 'Transfer', cycle: 19 },
		{ id: 'p3', name: 'Marta Díaz', doctor: 'Dr. Ruiz', stage: 'Beta pending', cycle: 27 }
	];

	// The patient names each row, so it always shows; the rest come and go.
	let shown = $state(['doctor', 'stage', 'cycle']);
	const hidden = $derived(COLUMNS.map(({ id }) => id).filter((id) => !shown.includes(id)));
</script>

<div class="flex w-full max-w-lg flex-col gap-3">
	<div class="flex justify-end">
		<Popover.Root>
			<Popover.Trigger size="sm"><Columns3 class="size-3.5" />Columns</Popover.Trigger>
			<Popover.Content>
				<CheckboxGroup.Root aria-label="Columns shown" bind:value={shown}>
					{#each COLUMNS as column (column.id)}
						<Checkbox.Root value={column.id} label={column.label} />
					{/each}
				</CheckboxGroup.Root>
			</Popover.Content>
		</Popover.Root>
	</div>
	<Table.Root aria-label="Patients" hiddenColumns={hidden}>
		<Table.Header>
			<Table.Row>
				<Table.Head id="name" rowHeader>Patient</Table.Head>
				<Table.Head id="doctor">Doctor</Table.Head>
				<Table.Head id="stage">Stage</Table.Head>
				<Table.Head id="cycle" class="text-end">Cycle day</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each patients as patient (patient.id)}
				<Table.Row id={patient.id}>
					<Table.Cell>{patient.name}</Table.Cell>
					<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
					<Table.Cell class="text-ink-muted">{patient.stage}</Table.Cell>
					<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
