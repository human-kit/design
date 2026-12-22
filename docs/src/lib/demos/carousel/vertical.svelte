<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	const notices = [
		'Martina Gómez confirmed her appointment',
		'Lab results for Juan Pérez are in',
		'Lucía Fernández asked for a new time'
	];
</script>

<Carousel.Root class="max-w-sm" aria-label="Notices" orientation="vertical">
	<Carousel.Viewport class="h-32">
		{#each notices as notice (notice)}
			<Carousel.Item>
				<div
					class="bg-surface shadow-control grid size-full place-items-center rounded-[var(--panel-radius,0.75rem)] px-12 text-center"
				>
					{notice}
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.SlideTriggers />
</Carousel.Root>
