<script lang="ts">
	import * as Table from '@registry/ui/table';
	import { tableStyles, type TableSelectionKey } from '@registry/ui/table';

	const samples = [
		{ id: 's1', code: 'EMB-2041', kind: 'Blastocyst, day 5', grade: '4AA' },
		{ id: 's2', code: 'EMB-2042', kind: 'Blastocyst, day 5', grade: '4AB' },
		{ id: 's3', code: 'EMB-2043', kind: 'Blastocyst, day 6', grade: '3BB' },
		{ id: 's4', code: 'EMB-2044', kind: 'Morula, day 4', grade: 'Arrested' }
	];

	let selected = $state.raw(new Set<TableSelectionKey>(['s1']));
</script>

<div class="flex w-full max-w-lg flex-col gap-2">
	<Table.Root
		aria-label="Embryos to thaw"
		selectionMode="multiple"
		disabledKeys={['s4']}
		selectedKeys={selected}
		onSelectionChange={(keys) => (selected = keys)}
	>
		<Table.Header>
			<Table.Row>
				<Table.Head id="select" width={40} class={tableStyles.check()}
					><Table.Checkbox /></Table.Head
				>
				<Table.Head id="code" rowHeader>Embryo</Table.Head>
				<Table.Head id="kind">Stage</Table.Head>
				<Table.Head id="grade" class="text-end">Grade</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each samples as sample (sample.id)}
				<Table.Row id={sample.id}>
					<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>
					<Table.Cell class="tabular-nums">{sample.code}</Table.Cell>
					<Table.Cell class="text-ink-muted">{sample.kind}</Table.Cell>
					<Table.Cell class="text-end">{sample.grade}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
	<p class="text-small text-ink-muted tabular-nums" aria-live="polite">
		{selected.size} of {samples.length - 1} chosen to thaw
	</p>
</div>
