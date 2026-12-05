<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as RadioGroup from '@registry/ui/radio-group';
</script>

<Field.Root label="Plan" description="The plan is changed by the company." group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} value="basic">
			<RadioGroup.Item value="basic" label="Basic" />
			<RadioGroup.Item value="pro" label="Pro" disabled />
			<RadioGroup.Item value="enterprise" label="Enterprise" disabled />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>
