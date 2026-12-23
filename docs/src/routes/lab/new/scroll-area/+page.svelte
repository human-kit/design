<script lang="ts">
	import { onMount } from 'svelte';
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as Avatar from '@registry/ui/avatar';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';

	const patients = [
		['Martina Sosa', 'Transfer follow-up, day 9'],
		['Julieta Paz', 'Stimulation, second scan'],
		['Camila Ríos', 'Consent signed this morning'],
		['Sofía Luna', 'Waiting for hormone results'],
		['Lucía Vera', 'Vitrification, four oocytes'],
		['Emilia Godoy', 'First visit, from Córdoba'],
		['Valentina Gómez', 'Embryo report ready'],
		['Florencia Díaz', 'Insurance approval pending'],
		['Carolina Ruiz', 'Donor match confirmed'],
		['Micaela Torres', 'Call back after 17:00'],
		['Paula Acosta', 'Ultrasound on Thursday'],
		['Rocío Medina', 'Beta result on Friday']
	];
	const times = ['08:10', '08:45', '09:20', '10:00', '10:40', '11:15'];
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
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4 sm:py-10"
	data-hydrated={hydrated || undefined}
>
	<header class="flex flex-col gap-1">
		<button
			type="button"
			class="text-ink-muted -ms-1 flex w-fit items-center py-1 pe-2"
			onclick={() => history.back()}><ChevronLeft class="size-4" /> Lab</button
		>
		<h1 class="text-title font-semibold tracking-tight">Today</h1>
	</header>

	<ScrollArea.Root
		label="Clinics"
		fade
		orientation="horizontal"
		contentClass="flex gap-2 px-px pt-1 pb-3"
	>
		{#each cities as city, i (city)}
			<span
				class={[
					'shrink-0 rounded-full px-3 py-1',
					i === 2 ? 'bg-ink text-canvas font-medium' : 'bg-surface shadow-control'
				]}>{city}</span
			>
		{/each}
	</ScrollArea.Root>

	<div class="bg-surface overflow-hidden rounded-2xl shadow-sm">
		<ScrollArea.Root label="Patients of the day" class="h-96 rounded-2xl">
			<ul>
				{#each patients as [name, note], i (name)}
					<li class="border-line flex items-center gap-3 border-b px-4 py-2.5 last:border-b-0">
						<Avatar.Root {name} size="lg" decorative />
						<div class="min-w-0 flex-1">
							<p class="truncate font-medium">{name}</p>
							<p class="text-small text-ink-muted truncate">{note}</p>
						</div>
						<span class="text-small text-ink-muted tabular-nums">{times[i % times.length]}</span>
					</li>
				{/each}
			</ul>
		</ScrollArea.Root>
	</div>
</main>
