<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';
	import * as Field from '@registry/ui/field';

	const labs = [
		{ id: 'andes', name: 'Andes Lab' },
		{ id: 'caribe', name: 'Caribe Diagnostics' },
		{ id: 'pacifico', name: 'Pacífico Genetics' },
		{ id: 'sabana', name: 'Sabana Clinical' }
	];

	let value = $state<string | number | null | (string | number)[]>(null);
	let touched = $state(false);
	const error = $derived(
		touched && value === null ? 'Choose the lab that runs the test.' : undefined
	);
</script>

<Field.Root
	label="Laboratory"
	description="Only labs with a signed agreement."
	required
	{error}
	class="w-64"
>
	{#snippet children(control)}
		<Combobox.Root
			bind:value
			placeholder="Search a lab"
			aria-labelledby={control['aria-labelledby']}
			aria-describedby={control['aria-describedby']}
			invalid={control.invalid}
			disabled={control.disabled}
			items={labs}
			onOpenChange={(open) => {
				if (!open) touched = true;
			}}
		>
			{#each labs as lab (lab.id)}
				<Combobox.Item id={lab.id}>{lab.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
	{/snippet}
</Field.Root>
