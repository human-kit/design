<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as Table from '@registry/ui/table';
	import { tableStyles } from '@registry/ui/table';

	type Patient = { id: string; name: string; cycle: number; stage: string };

	const first = ['Ana', 'Lucía', 'Marta', 'Sofía', 'Valentina', 'Camila', 'Laura', 'Paula'];
	const last = ['Gómez', 'Pérez', 'Díaz', 'Romero', 'Ruiz', 'Vega', 'Luna', 'Castro', 'Rojas'];
	const stages = ['Stimulation', 'Retrieval', 'Culture', 'Transfer', 'Beta test'];

	// Ten thousand patients, the same on every load.
	const patients: Patient[] = Array.from({ length: 10_000 }, (_, index) => ({
		id: `HC-${String(index + 1).padStart(5, '0')}`,
		name: `${first[index % first.length]} ${last[(index * 7) % last.length]}`,
		cycle: ((index * 11) % 28) + 1,
		stage: stages[(index * 7) % stages.length]
	}));

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(32);
	onMount(() => (rowHeight = Math.max(32, densityHeight('--row-height', 24))));
</script>

<!--
	The frame is the scroller: it needs a height. Every row is 32px, 36 on a touch device where a
	row can be chosen: the height the virtualizer is told. The columns get widths, since the rows
	drawn change as it scrolls and must not move them, and the table a least width, so on a phone it
	scrolls sideways instead of crushing a column.
-->
<Table.Root
	aria-label="Patients"
	selectionMode="multiple"
	keyboardNavigation="row"
	frameClass="max-w-xl h-80"
	class="min-w-116"
>
	<Table.Header>
		<Table.Row>
			<Table.Head id="select" width={40} class={tableStyles.check()}><Table.Checkbox /></Table.Head>
			<Table.Head id="record" width={88}>Record</Table.Head>
			<Table.Head id="name" rowHeader width={144}>Patient</Table.Head>
			<Table.Head id="cycle" width={80} class="text-end">Cycle day</Table.Head>
			<Table.Head id="stage" minWidth={112}>Stage</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body items={patients} virtualizer={{ rowHeight }}>
		{#snippet children(patient)}
			<Table.Row id={patient.id}>
				<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>
				<Table.Cell class="text-ink-muted tabular-nums">{patient.id}</Table.Cell>
				<Table.Cell>{patient.name}</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
				<Table.Cell class="text-ink-muted">{patient.stage}</Table.Cell>
			</Table.Row>
		{/snippet}
	</Table.Body>
</Table.Root>
