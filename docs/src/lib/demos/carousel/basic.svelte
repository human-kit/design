<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	// Drawn here, so the demo needs no file: a sky and a ridge for each place.
	const places = [
		{ name: 'Bariloche', sky: '#8fb8de', ridge: '#35586c' },
		{ name: 'Iguazú', sky: '#b7d7c2', ridge: '#2f6b4f' },
		{ name: 'Salta', sky: '#f0c9a0', ridge: '#a4533a' },
		{ name: 'Ushuaia', sky: '#c6cbe0', ridge: '#474d73' }
	];
</script>

<Carousel.Root class="max-w-sm" aria-label="Places" loop count={places.length}>
	<Carousel.Viewport>
		{#each places as place (place.name)}
			<Carousel.Item>
				<figure class="overflow-hidden rounded-[var(--panel-radius,0.75rem)]">
					<svg viewBox="0 0 320 200" class="block w-full" aria-hidden="true">
						<rect width="320" height="200" fill={place.sky} />
						<path d="M0 200V150L70 80l50 55 60-85 80 95 30-30 30 35v50Z" fill={place.ridge} />
					</svg>
					<figcaption class="sr-only">{place.name}</figcaption>
				</figure>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
	<Carousel.SlideTriggers />
</Carousel.Root>
