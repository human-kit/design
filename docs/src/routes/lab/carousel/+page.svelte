<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';
	import { onMount } from 'svelte';

	const slides = [1, 2, 3, 4, 5, 6];
	const card =
		'bg-surface shadow-control rounded-[var(--panel-radius,0.75rem)] grid h-40 w-full place-items-center text-heading';
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

{#snippet all()}
	{#each slides as n (n)}
		<Carousel.Item
			><button type="button" class={[card, 'data-focus-visible:shadow-focus']}>Slide {n}</button
			></Carousel.Item
		>
	{/each}
{/snippet}

<main class="mx-auto flex max-w-xl flex-col gap-8 p-6" data-hydrated={hydrated || undefined}>
	<div data-testid="one">
		<Carousel.Root aria-label="One at a time">
			<Carousel.Viewport>{@render all()}</Carousel.Viewport>
			<Carousel.Previous />
			<Carousel.Next />
			<Carousel.SlideTriggers />
			<Carousel.Status />
		</Carousel.Root>
	</div>
	<div data-testid="many">
		<Carousel.Root
			aria-label="Several"
			edgeFade
			class="[--carousel-slides-per-view:1.3] sm:[--carousel-slides-per-view:3.2]"
		>
			<Carousel.Viewport>{@render all()}</Carousel.Viewport>
			<Carousel.Previous />
			<Carousel.Next />
			<Carousel.SlideTriggers />
		</Carousel.Root>
	</div>
	<div data-testid="auto">
		<Carousel.Root aria-label="Autoplay" loop count={6}>
			<Carousel.Autoplay interval={4000} pauseOnHover={false} />
			<Carousel.Viewport>{@render all()}</Carousel.Viewport>
			<Carousel.SlideTriggers />
		</Carousel.Root>
	</div>
	<div data-testid="vertical">
		<Carousel.Root aria-label="Vertical" orientation="vertical">
			<Carousel.Viewport class="h-44">{@render all()}</Carousel.Viewport>
			<Carousel.Previous />
			<Carousel.Next />
			<Carousel.SlideTriggers />
		</Carousel.Root>
	</div>
	<div data-testid="thumbs">
		<Carousel.Root aria-label="Thumbnails">
			<Carousel.Viewport>{@render all()}</Carousel.Viewport>
			<Carousel.SlideTriggers thumbnails tabs>
				{#snippet children({ index })}
					<Carousel.SlideTrigger {index}>
						<span class="bg-surface-sunken text-meta grid h-10 w-14 place-items-center"
							>{index + 1}</span
						>
					</Carousel.SlideTrigger>
				{/snippet}
			</Carousel.SlideTriggers>
		</Carousel.Root>
	</div>
	<div data-testid="fits">
		<Carousel.Root aria-label="Fits" slidesPerView={3} count={3}>
			<Carousel.Viewport>
				{#each [1, 2, 3] as n (n)}
					<Carousel.Item><div class={card}>Slide {n}</div></Carousel.Item>
				{/each}
			</Carousel.Viewport>
			<Carousel.Previous />
			<Carousel.Next />
			<Carousel.SlideTriggers />
		</Carousel.Root>
	</div>
</main>
