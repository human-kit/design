<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';

	const cities = [
		'Buenos Aires',
		'Córdoba',
		'Rosario',
		'Mendoza',
		'La Plata',
		'Salta',
		'Neuquén',
		'Bariloche'
	];
</script>

<ScrollArea.Root
	label="Clinics"
	orientation="horizontal"
	fade
	class="w-72"
	contentClass="flex w-max gap-2 px-1 pt-1 pb-3"
>
	{#each cities as city (city)}
		<span class="bg-surface shadow-control text-body text-ink shrink-0 rounded-full px-3 py-1">
			{city}
		</span>
	{/each}
</ScrollArea.Root>
