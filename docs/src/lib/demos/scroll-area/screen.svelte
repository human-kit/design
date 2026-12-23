<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as Avatar from '@registry/ui/avatar';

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
	let city = $state('Rosario');

	// Chosen half out of sight, a city comes whole into view, past the fade.
	function choose(name: string, chip: HTMLElement) {
		city = name;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		chip.scrollIntoView({
			block: 'nearest',
			inline: 'nearest',
			behavior: still ? 'auto' : 'smooth'
		});
	}
</script>

<div class="text-body text-ink flex w-full max-w-md flex-col gap-4 text-left">
	<header class="flex flex-col gap-1">
		<p class="text-title font-semibold tracking-tight">Today</p>
	</header>

	<ScrollArea.Root
		label="Clinics"
		fade
		orientation="horizontal"
		contentClass="flex w-max min-w-full gap-2 px-1 pt-1 pb-3"
	>
		{#each cities as name (name)}
			<button
				type="button"
				aria-pressed={city === name}
				onclick={(event) => choose(name, event.currentTarget)}
				class={[
					'focus-visible:shadow-focus shrink-0 cursor-pointer rounded-full px-3 py-1 outline-hidden',
					city === name ? 'bg-ink text-canvas font-medium' : 'bg-surface shadow-control'
				]}>{name}</button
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
</div>
