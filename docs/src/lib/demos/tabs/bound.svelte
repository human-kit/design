<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Tabs from '@registry/ui/tabs';

	let tab = $state<string | number | null>('summary');
</script>

<Tabs.Root bind:value={tab} class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Tab value="summary">Summary</Tabs.Tab>
		<Tabs.Tab value="documents" count={2}>Documents</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="summary" class="flex flex-col items-start gap-2">
		<p class="text-body text-ink-muted">Two documents are waiting for a signature.</p>
		<Button.Root variant="outline" size="sm" onclick={() => (tab = 'documents')}
			>See documents</Button.Root
		>
	</Tabs.Panel>
	<Tabs.Panel value="documents">
		<p class="text-body text-ink-muted">Consent form and lab order, both unsigned.</p>
	</Tabs.Panel>
</Tabs.Root>
