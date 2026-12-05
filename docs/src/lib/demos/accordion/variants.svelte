<script lang="ts">
	import * as Accordion from '@registry/ui/accordion';
</script>

<Accordion.Root variant="ghost" selectionMode="multiple" class="w-full max-w-md">
	<Accordion.Item value="fees">
		<Accordion.Trigger>What does the fee cover?</Accordion.Trigger>
		<Accordion.Panel
			>The visits, the scans and the procedure. Medication is billed apart.</Accordion.Panel
		>
	</Accordion.Item>
	<Accordion.Item value="cancel">
		<Accordion.Trigger>Can I cancel a cycle?</Accordion.Trigger>
		<Accordion.Panel>Up to the first injection, at no cost.</Accordion.Panel>
	</Accordion.Item>
</Accordion.Root>
