<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
	import * as CheckboxGroup from '@registry/ui/checkbox-group';
	import * as Field from '@registry/ui/field';

	let days = $state<string[]>([]);
</script>

<Field.Root
	label="Days the clinic is open"
	required
	group
	error={days.length ? undefined : 'Pick at least one day.'}
>
	{#snippet children(control)}
		<CheckboxGroup.Root {...control} orientation="horizontal" bind:value={days}>
			<Checkbox.Root value="mon" label="Mon" />
			<Checkbox.Root value="tue" label="Tue" />
			<Checkbox.Root value="wed" label="Wed" />
			<Checkbox.Root value="thu" label="Thu" />
			<Checkbox.Root value="fri" label="Fri" />
		</CheckboxGroup.Root>
	{/snippet}
</Field.Root>
