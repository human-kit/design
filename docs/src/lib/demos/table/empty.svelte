<script lang="ts">
	import * as Table from '@registry/ui/table';
</script>

<Table.Root aria-label="Pending invoices" frameClass="max-w-xl">
	<Table.Header>
		<Table.Row>
			<Table.Head id="number" rowHeader>Invoice</Table.Head>
			<Table.Head id="patient">Patient</Table.Head>
			<Table.Head id="total" class="text-end">Total</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		<Table.Empty>No invoices wait to be sent.</Table.Empty>
	</Table.Body>
</Table.Root>
