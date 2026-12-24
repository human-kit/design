<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import * as Table from '@registry/ui/table';
	import { SvelteSet } from 'svelte/reactivity';

	const cycles = [
		{
			id: 'c1',
			patient: 'Ana María Gómez',
			doctor: 'Dr. Ruiz',
			stage: 'Stimulation',
			balance: 8450
		},
		{
			id: 'c2',
			patient: 'Marta Díaz Ocampo',
			doctor: 'Dr. Ruiz',
			stage: 'Beta pending',
			balance: 12900
		},
		{
			id: 'c3',
			patient: 'Daniela Suárez',
			doctor: 'Dr. Ruiz',
			stage: 'Stimulation',
			balance: 9100
		},
		{ id: 'c4', patient: 'Lucía Pérez', doctor: 'Dr. Vega', stage: 'Transfer', balance: 3200 },
		{
			id: 'c5',
			patient: 'Valentina Castro',
			doctor: 'Dr. Vega',
			stage: 'Stimulation',
			balance: 6300
		},
		{ id: 'c6', patient: 'Sofía Romero', doctor: 'Dr. Luna', stage: 'Pregnant', balance: 1850 }
	];

	const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

	// One group per doctor, in the order they first appear.
	const doctors = [...new Set(cycles.map((cycle) => cycle.doctor))];
	const groups = doctors.map((doctor) => {
		const rows = cycles.filter((cycle) => cycle.doctor === doctor);
		return { doctor, rows, total: rows.reduce((sum, row) => sum + row.balance, 0) };
	});

	const folded = new SvelteSet<string>(['Dr. Luna']);
	const toggle = (doctor: string) =>
		folded.has(doctor) ? folded.delete(doctor) : folded.add(doctor);
</script>

<!--
	A section row heads each group: a press, `Enter` or `Space` folds it. It says how many rows
	it holds and their total, under the column it adds up.
-->
<Table.Root aria-label="Cycles by doctor" frameClass="max-w-xl" class="min-w-100">
	<Table.Header>
		<Table.Row>
			<Table.Head id="patient" rowHeader>Patient</Table.Head>
			<Table.Head id="stage">Stage</Table.Head>
			<Table.Head id="balance" width={112} class="text-end">Balance</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each groups as group (group.doctor)}
			{@const open = !folded.has(group.doctor)}
			<Table.SectionRow
				id={group.doctor}
				aria-expanded={open}
				class="cursor-pointer"
				onAction={() => toggle(group.doctor)}
			>
				<span class="flex items-center gap-1.5">
					<ChevronRight
						aria-hidden="true"
						class="size-3.5 shrink-0 transition-transform duration-150 ease-out {open
							? 'rotate-90'
							: ''}"
					/>
					{group.doctor}
					<span class="text-ink-subtle font-normal tabular-nums">{group.rows.length}</span>
					<span class="ms-auto font-normal tabular-nums">{money.format(group.total)}</span>
				</span>
			</Table.SectionRow>
			{#if open}
				{#each group.rows as cycle (cycle.id)}
					<Table.Row id={cycle.id} fold>
						<Table.Cell>{cycle.patient}</Table.Cell>
						<Table.Cell class="text-ink-muted">{cycle.stage}</Table.Cell>
						<Table.Cell class="text-end tabular-nums">{money.format(cycle.balance)}</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
		{/each}
	</Table.Body>
</Table.Root>
