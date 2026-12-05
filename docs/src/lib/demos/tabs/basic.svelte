<script lang="ts">
	import * as Tabs from '@registry/ui/tabs';
</script>

<Tabs.Root value="summary" class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Tab value="summary">Summary</Tabs.Tab>
		<Tabs.Tab value="treatments" count={3}>Treatments</Tabs.Tab>
		<Tabs.Tab value="documents" count={12}>Documents</Tabs.Tab>
		<Tabs.Tab value="billing" disabled>Billing</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="summary">
		<p class="text-body text-ink-muted">Last visit on 12 March, next one in two weeks.</p>
	</Tabs.Panel>
	<Tabs.Panel value="treatments">
		<p class="text-body text-ink-muted">Three treatments, one of them in progress.</p>
	</Tabs.Panel>
	<Tabs.Panel value="documents">
		<p class="text-body text-ink-muted">Twelve documents, all of them signed.</p>
	</Tabs.Panel>
	<Tabs.Panel value="billing">
		<p class="text-body text-ink-muted">No invoices yet.</p>
	</Tabs.Panel>
</Tabs.Root>
