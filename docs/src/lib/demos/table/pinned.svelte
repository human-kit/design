<script lang="ts">
	import * as Table from '@registry/ui/table';

	const days = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'];
	const embryos = Array.from({ length: 10 }, (_, index) => ({
		id: `EMB-${2041 + index}`,
		grades: days.map((_, day) =>
			day < 2 ? `${2 * (day + 1)}-cell` : ['8A', 'M', '3AB', '4AA'][(index + day) % 4]
		),
		outcome: ['Frozen', 'Transferred', 'Discarded'][index % 3]
	}));
</script>

<!--
	The frame scrolls both ways. The header stays on top, the embryo at the start and the outcome
	at the end, each with a rule on the side the rest scrolls under.
-->
<Table.Root aria-label="Embryo grading" frameClass="max-w-lg max-h-64" ssrMinTableWidth={656}>
	<Table.Header>
		<Table.Row>
			<Table.Head id="embryo" rowHeader pin="left" width={104}>Embryo</Table.Head>
			{#each days as day (day)}
				<Table.Head id={day} width={72}>{day}</Table.Head>
			{/each}
			<Table.Head id="outcome" pin="right" width={120}>Outcome</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each embryos as embryo (embryo.id)}
			<Table.Row id={embryo.id}>
				<Table.Cell class="tabular-nums">{embryo.id}</Table.Cell>
				{#each embryo.grades as grade, day (day)}
					<Table.Cell class="text-ink-muted tabular-nums">{grade}</Table.Cell>
				{/each}
				<Table.Cell>{embryo.outcome}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
