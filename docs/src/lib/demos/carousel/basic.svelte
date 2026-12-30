<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	const cities = ['Buenos Aires', 'Córdoba', 'Rosario'];
</script>

<Carousel.Root class="max-w-sm" aria-label="Clinics">
	<Carousel.Viewport>
		{#each cities as city (city)}
			<Carousel.Item>
				<div
					class="bg-surface text-heading text-ink shadow-control grid h-32 place-items-center rounded-[var(--panel-radius,0.75rem)]"
				>
					{city}
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
	<Carousel.SlideTriggers />
</Carousel.Root>
