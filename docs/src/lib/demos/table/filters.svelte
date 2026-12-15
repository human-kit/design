<script lang="ts">
	import * as SearchField from '@registry/ui/search-field';
	import * as Table from '@registry/ui/table';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	const patients = [
		{ id: 'p1', name: 'Ana Gómez', doctor: 'Dr. Ruiz', stage: 'Stimulation' },
		{ id: 'p2', name: 'Lucía Pérez', doctor: 'Dr. Vega', stage: 'Transfer' },
		{ id: 'p3', name: 'Marta Díaz', doctor: 'Dr. Ruiz', stage: 'Beta pending' },
		{ id: 'p4', name: 'Valentina Castro', doctor: 'Dr. Vega', stage: 'Stimulation' },
		{ id: 'p5', name: 'Sofía Romero', doctor: 'Dr. Luna', stage: 'Transfer' }
	];
	// Short names on the toggles, so the four fit a phone's column in one row.
	const STAGES = [
		{ value: 'All', label: 'All' },
		{ value: 'Stimulation', label: 'Stimulation' },
		{ value: 'Transfer', label: 'Transfer' },
		{ value: 'Beta pending', label: 'Beta' }
	];

	let query = $state('');
	let stage = $state(['All']);

	const rows = $derived(
		patients.filter(
			(patient) =>
				(stage[0] === 'All' || patient.stage === stage[0]) &&
				`${patient.name} ${patient.doctor}`.toLowerCase().includes(query.trim().toLowerCase())
		)
	);
</script>

<div class="flex w-full max-w-xl flex-col gap-3">
	<div class="flex flex-wrap items-center gap-2">
		<SearchField.Root
			class="w-48"
			aria-label="Search patients"
			placeholder="Patient or doctor"
			bind:value={query}
		/>
		<ToggleGroup.Root
			selectionMode="single"
			disallowEmptySelection
			variant="outline"
			bind:value={stage}
			aria-label="Stage"
		>
			{#each STAGES as { value, label } (value)}
				<ToggleGroup.Item {value}>{label}</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	</div>
	<Table.Root aria-label="Patients">
		<Table.Header>
			<Table.Row>
				<Table.Head id="name" rowHeader>Patient</Table.Head>
				<Table.Head id="doctor">Doctor</Table.Head>
				<Table.Head id="stage">Stage</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each rows as patient (patient.id)}
				<Table.Row id={patient.id}>
					<Table.Cell>{patient.name}</Table.Cell>
					<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
					<Table.Cell class="text-ink-muted">{patient.stage}</Table.Cell>
				</Table.Row>
			{/each}
			<Table.Empty>No patient matches these filters.</Table.Empty>
		</Table.Body>
	</Table.Root>
</div>
