<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import * as Table from '@registry/ui/table';
	import Plus from '@lucide/svelte/icons/plus';
	import SearchX from '@lucide/svelte/icons/search-x';
</script>

<Table.Root aria-label="Patients" frameClass="max-w-xl">
	<Table.Header>
		<Table.Row>
			<Table.Head id="patient" rowHeader>Patient</Table.Head>
			<Table.Head id="document">Document</Table.Head>
			<Table.Head id="visit">Last visit</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		<Table.Empty>
			<EmptyState.Root size="sm" title="No patients match “Restrepo”">
				Check the spelling, or search by document number.
				{#snippet icon()}<SearchX />{/snippet}
				{#snippet actions()}
					<Button.Root size="sm" variant="outline">Clear search</Button.Root>
					<Button.Root size="sm" variant="ghost" icon={Plus}>New patient</Button.Root>
				{/snippet}
			</EmptyState.Root>
		</Table.Empty>
	</Table.Body>
</Table.Root>
