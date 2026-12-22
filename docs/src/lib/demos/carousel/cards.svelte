<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	const clinics = [
		{ city: 'Buenos Aires', patients: 214 },
		{ city: 'Córdoba', patients: 98 },
		{ city: 'Rosario', patients: 87 },
		{ city: 'Mendoza', patients: 64 },
		{ city: 'La Plata', patients: 51 },
		{ city: 'Salta', patients: 33 }
	];
</script>

<!-- The number per view is a class, so CSS answers to the screen and the server is right. -->
<Carousel.Root
	aria-label="Clinics"
	edgeFade
	class="[--carousel-slides-per-view:1.3] sm:[--carousel-slides-per-view:3]"
>
	<Carousel.Viewport>
		{#each clinics as clinic (clinic.city)}
			<Carousel.Item>
				<div class="bg-surface shadow-control rounded-[var(--panel-radius,0.75rem)] p-3">
					<div class="text-ink-muted">{clinic.city}</div>
					<div class="text-heading tabular-nums">{clinic.patients}</div>
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
	<Carousel.SlideTriggers />
</Carousel.Root>
