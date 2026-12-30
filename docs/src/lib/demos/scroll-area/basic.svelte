<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';

	const patients = [
		'Martina Sosa',
		'Julieta Paz',
		'Camila Ríos',
		'Sofía Luna',
		'Lucía Vera',
		'Emilia Godoy',
		'Valentina Gómez',
		'Florencia Díaz',
		'Carolina Ruiz',
		'Micaela Torres',
		'Paula Acosta',
		'Rocío Medina'
	];
</script>

<ScrollArea.Root label="Patients of the day" class="bg-surface shadow-control h-56 w-64 rounded-xl">
	<ul class="text-body text-ink">
		{#each patients as name (name)}
			<li class="border-line border-b px-3 py-2 last:border-b-0">{name}</li>
		{/each}
	</ul>
</ScrollArea.Root>
