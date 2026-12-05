<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
	import * as CheckboxGroup from '@registry/ui/checkbox-group';
	import * as Field from '@registry/ui/field';

	let tests = $state<string[]>(['hiv']);
</script>

<Field.Root label="Screening tests" description="Pick every test the lab will run." group>
	{#snippet children(control)}
		<CheckboxGroup.Root {...control} bind:value={tests}>
			<Checkbox.Root value="hiv" label="HIV" />
			<Checkbox.Root value="hepatitis-b" label="Hepatitis B" />
			<Checkbox.Root value="hepatitis-c" label="Hepatitis C" />
			<Checkbox.Root value="syphilis" label="Syphilis" />
		</CheckboxGroup.Root>
	{/snippet}
</Field.Root>
