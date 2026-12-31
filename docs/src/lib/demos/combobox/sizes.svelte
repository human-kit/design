<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const sizes = ['sm', 'default', 'lg'] as const;

	const sites = [
		{ id: 'belgrano', name: 'Belgrano' },
		{ id: 'cordoba', name: 'Córdoba' },
		{ id: 'mendoza', name: 'Mendoza' },
		{ id: 'rosario', name: 'Rosario' }
	];
</script>

<div class="grid w-full max-w-xl items-start gap-3 sm:grid-cols-2">
	{#each sizes as size (size)}
		<Combobox.Root
			{size}
			aria-label="Site, {size}"
			placeholder="Search a site"
			items={sites}
			defaultValue="rosario"
		>
			{#each sites as site (site.id)}
				<Combobox.Item id={site.id}>{site.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
		<Combobox.Root
			{size}
			aria-label="Sites, {size}"
			placeholder="Add a site"
			selectionMode="multiple"
			items={sites}
			defaultValue={['mendoza']}
		>
			{#each sites as site (site.id)}
				<Combobox.Item id={site.id}>{site.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
	{/each}
</div>
