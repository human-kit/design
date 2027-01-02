<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import * as Button from '@registry/ui/button';
	import * as Table from '@registry/ui/table';
	import { tableStyles } from '@registry/ui/table';
	import { SvelteSet } from 'svelte/reactivity';

	const cycles = [
		{
			id: 'IVF-318',
			patient: 'Ana María Gómez',
			retrieved: 14,
			embryos: [
				{ id: 'IVF-318-1', grade: '4AA', day: 5, fate: 'Transferred' },
				{ id: 'IVF-318-2', grade: '4AB', day: 5, fate: 'Frozen' },
				{ id: 'IVF-318-3', grade: '3BB', day: 6, fate: 'Frozen' }
			]
		},
		{
			id: 'IVF-322',
			patient: 'Lucía Pérez',
			retrieved: 8,
			embryos: [{ id: 'IVF-322-1', grade: '4AB', day: 5, fate: 'Frozen' }]
		},
		{ id: 'IVF-327', patient: 'Marta Díaz Ocampo', retrieved: 5, embryos: [] }
	];

	const open = new SvelteSet<string>(['IVF-318']);
</script>

<!--
	The chevron is a button in an interactive cell: it says whether the cycle is open, and its
	embryos follow as rows of their own, in the same columns, a step in and a step smaller.
-->
<Table.Root aria-label="Cycles and their embryos" frameClass="max-w-xl" class="min-w-100">
	<Table.Header>
		<Table.Row>
			<Table.Head id="expand" width={40} textValue="Embryos">
				<span class="sr-only">Embryos</span>
			</Table.Head>
			<Table.Head id="cycle" rowHeader>Cycle</Table.Head>
			<Table.Head id="detail">Patient</Table.Head>
			<Table.Head id="count" width={96} class="text-end">Embryos</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each cycles as cycle (cycle.id)}
			{@const expanded = open.has(cycle.id)}
			<Table.Row id={cycle.id}>
				<Table.InteractiveCell class={tableStyles.actions()}>
					{#if cycle.embryos.length > 0}
						<Button.Root
							variant="ghost"
							size="icon-sm"
							aria-label="Embryos of {cycle.id}"
							aria-expanded={expanded}
							onclick={() => (expanded ? open.delete(cycle.id) : open.add(cycle.id))}
						>
							<ChevronRight
								class="transition-transform duration-150 ease-out {expanded ? 'rotate-90' : ''}"
							/>
						</Button.Root>
					{/if}
				</Table.InteractiveCell>
				<Table.Cell class="tabular-nums">{cycle.id}</Table.Cell>
				<Table.Cell class="text-ink-muted">{cycle.patient}</Table.Cell>
				<Table.Cell class="text-end tabular-nums">{cycle.embryos.length}</Table.Cell>
			</Table.Row>
			{#if expanded}
				{#each cycle.embryos as embryo (embryo.id)}
					<Table.Row
						id={embryo.id}
						fold
						class="text-small [--row-fill:color-mix(in_oklch,var(--color-ink)_2%,transparent)]"
					>
						<Table.Cell></Table.Cell>
						<Table.Cell class="text-ink-muted ps-6 tabular-nums">{embryo.id}</Table.Cell>
						<Table.Cell class="text-ink-muted"
							>Day {embryo.day}, {embryo.fate.toLowerCase()}</Table.Cell
						>
						<Table.Cell class="text-end">{embryo.grade}</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
		{/each}
	</Table.Body>
</Table.Root>
