<script lang="ts">
	import { onMount } from 'svelte';
	import * as Carousel from '@registry/ui/carousel';
	import Landscape from './Landscape.svelte';

	const places = ['Bariloche', 'Iguazú', 'Salta', 'Ushuaia'] as const;
	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Salta'];

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Carousel</h1>
	</header>
	<Carousel.Root aria-label="Places" effect="parallax" loop count={places.length}>
		<Carousel.Viewport>
			{#each places as place (place)}
				<Carousel.Item><div data-carousel-media><Landscape {place} /></div></Carousel.Item>
			{/each}
		</Carousel.Viewport>
		<Carousel.Previous />
		<Carousel.Next />
		<Carousel.SlideTriggers />
	</Carousel.Root>
	<Carousel.Root aria-label="Clinics" effect="depth" class="[--carousel-slides-per-view:1.3]">
		<Carousel.Viewport>
			{#each clinics as clinic (clinic)}
				<Carousel.Item
					><div class="bg-surface shadow-control rounded-[var(--panel-radius,0.75rem)] p-4">
						{clinic}
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers />
	</Carousel.Root>
	<Carousel.Root aria-label="Gallery">
		<Carousel.Viewport>
			{#each places as place (place)}
				<Carousel.Item
					><div class="overflow-hidden rounded-[var(--panel-radius,0.75rem)]">
						<Landscape {place} />
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers thumbnails>
			{#snippet children({ index })}
				<Carousel.SlideTrigger {index}
					><div class="w-16"><Landscape place={places[index]} /></div></Carousel.SlideTrigger
				>
			{/snippet}
		</Carousel.SlideTriggers>
	</Carousel.Root>
	<Carousel.Root aria-label="Notices" loop count={3}>
		<Carousel.Autoplay />
		<Carousel.Viewport>
			{#each ['Martina Sosa confirmed Thursday', 'Lab results for Julieta Paz are in', 'Camila Ríos asked for a new time'] as notice (notice)}
				<Carousel.Item
					><div
						class="bg-surface shadow-control grid h-28 place-items-center rounded-[var(--panel-radius,0.75rem)] px-10 text-center"
					>
						{notice}
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers />
	</Carousel.Root>
</main>
