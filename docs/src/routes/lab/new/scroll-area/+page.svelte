<script lang="ts">
	import { onMount } from 'svelte';
	import * as ScrollArea from '@registry/ui/scroll-area';

	const patients = [
		'Martina Sosa',
		'Julieta Paz',
		'Camila Ríos',
		'Sofía Luna',
		'Lucía Vera',
		'Emilia Godoy'
	];
	const notes = Array.from(
		{ length: 30 },
		(_, i) => `${patients[i % patients.length]}: follow-up after the transfer.`
	);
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

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Scroll Area</h1>
	</header>
	<div class="bg-surface rounded-xl shadow-sm">
		<ScrollArea.Root label="Visit notes" fade class="h-64 p-3">
			<ul class="text-ink-muted flex flex-col gap-2">
				{#each notes as note, i (i)}<li>{note}</li>{/each}
			</ul>
		</ScrollArea.Root>
	</div>
	<div class="bg-surface rounded-xl shadow-sm">
		<ScrollArea.Root label="Clinics" fade orientation="horizontal" class="p-3 pb-4">
			<ul class="flex w-max gap-2">
				{#each cities as city (city)}<li class="bg-ink/4 rounded-lg px-4 py-3">{city}</li>{/each}
			</ul>
		</ScrollArea.Root>
	</div>
</main>
