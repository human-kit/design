<!-- A fixture for the end-to-end tests, not a page of the docs: the scroll area in each
     direction, and one that does not overflow. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as ScrollArea from '@registry/ui/scroll-area';

	const patients = [
		'Martina Álvarez',
		'Lucía Fernández',
		'Sofía Benítez',
		'Camila Rodríguez',
		'Valentina Gómez',
		'Julieta Sosa',
		'Agustina Romero',
		'Florencia Díaz',
		'Carolina Ruiz',
		'Micaela Torres',
		'Paula Acosta',
		'Rocío Medina'
	];
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="flex w-80 flex-col gap-4 p-8" data-hydrated={hydrated || undefined}>
	<div class="bg-surface rounded-xl shadow-sm" data-testid="tall">
		<ScrollArea.Root label="Patients" fade class="h-40 rounded-xl" contentClass="p-3">
			<ul class="text-body flex flex-col gap-1.5">
				{#each patients as name (name)}<li>{name}</li>{/each}
			</ul>
		</ScrollArea.Root>
	</div>
	<div class="bg-surface rounded-xl shadow-sm" data-testid="wide">
		<ScrollArea.Root label="Days" orientation="horizontal" contentClass="flex gap-2 p-3">
			{#each patients as name (name)}<span class="shrink-0">{name}</span>{/each}
		</ScrollArea.Root>
	</div>
	<div class="bg-surface rounded-xl shadow-sm" data-testid="short">
		<ScrollArea.Root label="Notes" class="max-h-40" contentClass="p-3"
			>No notes yet.</ScrollArea.Root
		>
	</div>
</main>
