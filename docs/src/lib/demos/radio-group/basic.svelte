<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as RadioGroup from '@registry/ui/radio-group';

	let payment = $state('insurer');
</script>

<Field.Root label="Who pays the consultation" group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} bind:value={payment}>
			<RadioGroup.Item value="patient" label="The patient" />
			<RadioGroup.Item
				value="insurer"
				label="The insurer"
				description="It is billed at the end of the month."
			/>
			<RadioGroup.Item value="clinic" label="The clinic" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>
