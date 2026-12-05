<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as RadioGroup from '@registry/ui/radio-group';

	let answer = $state<string | null>(null);
</script>

<Field.Root
	label="Is the patient allergic to penicillin"
	required
	group
	error={answer ? undefined : 'Answer before the prescription.'}
>
	{#snippet children(control)}
		<RadioGroup.Root {...control} bind:value={answer}>
			<RadioGroup.Item value="yes" label="Yes" />
			<RadioGroup.Item value="no" label="No" />
			<RadioGroup.Item value="unknown" label="Does not know" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>
