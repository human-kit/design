<script lang="ts">
	import * as Menubar from '@registry/ui/menubar';
</script>

<Menubar.Root aria-label="Clinic" orientation="vertical" variant="outline">
	{#each ['Agenda', 'Patients', 'Billing'] as name (name)}
		<Menubar.Menu value={name}>
			<Menubar.Trigger>{name}</Menubar.Trigger>
			<Menubar.Content>
				<Menubar.Item>Open {name.toLowerCase()}</Menubar.Item>
				<Menubar.Item>Export as CSV</Menubar.Item>
			</Menubar.Content>
		</Menubar.Menu>
	{/each}
</Menubar.Root>
