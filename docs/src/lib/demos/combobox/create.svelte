<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';
	import Plus from '@lucide/svelte/icons/plus';

	let insurers = $state([
		{ id: 'osde', name: 'OSDE' },
		{ id: 'swiss-medical', name: 'Swiss Medical' },
		{ id: 'galeno', name: 'Galeno' },
		{ id: 'ioma', name: 'IOMA' }
	]);

	let value = $state<string | number | null | (string | number)[]>([]);
	let query = $state('');

	const name = $derived(query.trim());
	const isNew = $derived(
		name !== '' && !insurers.some((insurer) => insurer.name.toLowerCase() === name.toLowerCase())
	);

	function create() {
		const id = name.toLowerCase().replaceAll(' ', '-');
		insurers.push({ id, name });
		value = [...(value as string[]), id];
		query = '';
	}
</script>

<Combobox.Root
	class="w-80 max-w-full"
	aria-label="Health insurers"
	placeholder="Search or add an insurer"
	selectionMode="multiple"
	items={insurers}
	bind:value
	bind:inputValue={query}
>
	{#each insurers as insurer (insurer.id)}
		<Combobox.Item id={insurer.id}>{insurer.name}</Combobox.Item>
	{/each}
	{#if isNew}
		<!-- An action, not a value. Its text is what was typed, so the filter never hides it. -->
		<Combobox.Item id="create" textValue={query} onAction={create}>
			<span class="flex min-w-0 items-center gap-1.5">
				<Plus aria-hidden="true" /><span class="truncate">Add “{name}”</span>
			</span>
		</Combobox.Item>
	{/if}
</Combobox.Root>
