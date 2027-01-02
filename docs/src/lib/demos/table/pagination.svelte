<script lang="ts">
	import * as Pagination from '@registry/ui/pagination';
	import * as Table from '@registry/ui/table';

	const first = ['Ana', 'Lucía', 'Marta', 'Sofía', 'Valentina', 'Camila', 'Laura'];
	const last = ['Gómez', 'Pérez', 'Díaz', 'Romero', 'Ruiz', 'Vega', 'Luna', 'Castro'];
	const invoices = Array.from({ length: 47 }, (_, index) => ({
		id: `FE-${String(4810 + index)}`,
		patient: `${first[index % first.length]} ${last[(index * 3) % last.length]}`,
		total: 180 + ((index * 137) % 900)
	}));

	const perPage = 5;
	let page = $state(1);
	const rows = $derived(invoices.slice((page - 1) * perPage, page * perPage));
	const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
</script>

<!-- Every page keeps five rows, so the pager under it does not move as it turns. -->
<div class="flex w-full max-w-lg flex-col gap-3">
	<Table.Root aria-label="Invoices" class="min-w-90" stack="narrow">
		<Table.Header>
			<Table.Row>
				<Table.Head id="id" rowHeader width={104}>Invoice</Table.Head>
				<Table.Head id="patient">Patient</Table.Head>
				<Table.Head id="total" width={104} class="text-end">Total</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each rows as invoice (invoice.id)}
				<Table.Row id={invoice.id}>
					<Table.Cell class="tabular-nums">{invoice.id}</Table.Cell>
					<Table.Cell class="text-ink-muted">{invoice.patient}</Table.Cell>
					<Table.Cell class="text-end tabular-nums">{money.format(invoice.total)}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
	<div class="flex flex-wrap items-center justify-between gap-3">
		<p class="text-small text-ink-muted tabular-nums">
			{(page - 1) * perPage + 1}–{Math.min(page * perPage, invoices.length)} of {invoices.length}
		</p>
		<Pagination.Root bind:page count={Math.ceil(invoices.length / perPage)} label="Invoice pages" />
	</div>
</div>
