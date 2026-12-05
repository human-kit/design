<script lang="ts">
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import * as Button from '@registry/ui/button';
	import * as Spinner from '@registry/ui/spinner';
	import * as Table from '@registry/ui/table';

	const results = [
		{ id: 'r1', test: 'Estradiol', value: '1,840 pg/mL', taken: '07:10' },
		{ id: 'r2', test: 'Progesterone', value: '0.9 ng/mL', taken: '07:10' },
		{ id: 'r3', test: 'LH', value: '4.2 mIU/mL', taken: '07:10' }
	];

	let loading = $state(false);
	function reload() {
		loading = true;
		setTimeout(() => (loading = false), 1600);
	}
</script>

<!-- While it loads, the body has no rows: the empty row says so, with a spinner and no skeleton. -->
<div class="flex w-full max-w-lg flex-col gap-3">
	<div class="flex justify-end">
		<Button.Root variant="outline" size="sm" icon={RotateCw} pending={loading} onclick={reload}>
			Reload
		</Button.Root>
	</div>
	<Table.Root aria-label="Lab results today" aria-busy={loading} class="min-w-90">
		<Table.Header>
			<Table.Row>
				<Table.Head id="test" rowHeader>Test</Table.Head>
				<Table.Head id="value" class="text-end">Value</Table.Head>
				<Table.Head id="taken" width={88} class="text-end">Taken</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#if !loading}
				{#each results as result (result.id)}
					<Table.Row id={result.id}>
						<Table.Cell>{result.test}</Table.Cell>
						<Table.Cell class="text-end tabular-nums">{result.value}</Table.Cell>
						<Table.Cell class="text-ink-muted text-end tabular-nums">{result.taken}</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
			<Table.Empty><Spinner.Root label="Loading the results…" /></Table.Empty>
		</Table.Body>
	</Table.Root>
</div>
