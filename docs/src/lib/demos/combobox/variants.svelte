<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const variants = ['outline', 'filled', 'ghost', 'underline'] as const;

	const sites = [
		{ id: 'belgrano', name: 'Belgrano' },
		{ id: 'cordoba', name: 'Córdoba' },
		{ id: 'mendoza', name: 'Mendoza' },
		{ id: 'rosario', name: 'Rosario' }
	];
</script>

<div class="grid w-full max-w-xl items-start gap-3 sm:grid-cols-2">
	{#each variants as variant (variant)}
		<Combobox.Root
			{variant}
			aria-label="Site, {variant}"
			placeholder="Search a site"
			items={sites}
			defaultValue="rosario"
		>
			{#each sites as site (site.id)}
				<Combobox.Item id={site.id}>{site.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
		<Combobox.Root
			{variant}
			aria-label="Sites, {variant}"
			placeholder="Add a site"
			selectionMode="multiple"
			items={sites}
			defaultValue={['belgrano', 'mendoza']}
		>
			{#each sites as site (site.id)}
				<Combobox.Item id={site.id}>{site.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
	{/each}
</div>
