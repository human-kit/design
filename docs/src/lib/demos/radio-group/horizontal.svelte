<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as RadioGroup from '@registry/ui/radio-group';
</script>

<Field.Root label="Shift" group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} orientation="horizontal" value="morning">
			<RadioGroup.Item value="morning" label="Morning" />
			<RadioGroup.Item value="afternoon" label="Afternoon" />
			<RadioGroup.Item value="night" label="Night" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>
