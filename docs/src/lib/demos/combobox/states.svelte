<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const studies = [
		{ id: 'ferritin', name: 'Ferritin' },
		{ id: 'thyroid', name: 'Thyroid panel' },
		{ id: 'vitamin-d', name: 'Vitamin D' }
	];

	const states = [
		{ name: 'Invalid', invalid: true },
		{ name: 'Read-only', readonly: true },
		{ name: 'Disabled', disabled: true }
	];
</script>

<div class="grid w-full max-w-xl items-start gap-3 sm:grid-cols-2">
	{#each states as { name, ...state } (name)}
		<Combobox.Root aria-label="{name} study" items={studies} defaultValue="ferritin" {...state}>
			{#each studies as study (study.id)}
				<Combobox.Item id={study.id}>{study.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
		<Combobox.Root
			aria-label="{name} studies"
			selectionMode="multiple"
			items={studies}
			defaultValue={['ferritin', 'thyroid']}
			{...state}
		>
			{#each studies as study (study.id)}
				<Combobox.Item id={study.id}>{study.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
	{/each}
</div>
