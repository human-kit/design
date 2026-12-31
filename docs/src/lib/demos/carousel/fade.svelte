<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	const steps = ['Choose a treatment', 'Meet your doctor', 'Plan the dates'];
</script>

<!-- Stacked slides stay in one place, and each one's distance from the current one fades it. -->
<Carousel.Root class="max-w-sm" aria-label="How it starts" stacked count={steps.length}>
	<Carousel.Autoplay />
	<Carousel.Viewport>
		{#each steps as step, index (step)}
			<Carousel.Item
				class="[opacity:calc(1-max(var(--carousel-slide-progress,0),-1*var(--carousel-slide-progress,0)))]"
			>
				<div
					class="bg-surface text-heading shadow-control grid h-40 place-items-center rounded-[var(--panel-radius,0.75rem)]"
				>
					{index + 1}. {step}
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.SlideTriggers />
</Carousel.Root>
