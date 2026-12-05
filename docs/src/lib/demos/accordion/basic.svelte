<script lang="ts">
	import * as Accordion from '@registry/ui/accordion';
</script>

<Accordion.Root value={['stimulation']} class="w-full max-w-md">
	<Accordion.Item value="stimulation">
		<Accordion.Trigger>Stimulation</Accordion.Trigger>
		<Accordion.Panel>Ten days of daily injections, with a scan every other day.</Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="retrieval">
		<Accordion.Trigger>Retrieval</Accordion.Trigger>
		<Accordion.Panel>A short procedure under sedation, about twenty minutes.</Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="transfer" disabled>
		<Accordion.Trigger>Transfer</Accordion.Trigger>
		<Accordion.Panel>Scheduled once the embryos are ready.</Accordion.Panel>
	</Accordion.Item>
</Accordion.Root>
