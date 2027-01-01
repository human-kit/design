<script lang="ts">
	import { setCarouselEdges, setCarouselProgress, setCarouselStyles } from './context';
	import { carouselVariants } from './carousel-variants';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ScrollEdgeWash } from '@registry/ui/scroll-edge';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Root> & {
		/** Blurs the slides that are cut off at a side into it; in a vertical one, fades them. */
		edgeFade?: boolean;
		/** The surface the carousel stands on, which `edgeFade` washes into. */
		wash?: ScrollEdgeWash;
		/**
		 * How a slide moves as it comes: `depth` sets the ones at the sides back, `parallax` moves
		 * what carries `data-carousel-media` slower than its slide.
		 */
		effect?: 'none' | 'depth' | 'parallax';
		/** Keeps the arrows in view on a touch device too. */
		touchArrows?: boolean;
	};

	let {
		edgeFade = false,
		wash = 'canvas',
		effect = 'none',
		touchArrows = false,
		progress = true,
		class: className,
		index = $bindable(),
		element = $bindable(),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(carouselVariants({ edgeFade, effect, touchArrows }));
	setCarouselStyles(() => styles);
	setCarouselProgress(() => progress);
	setCarouselEdges(() => ({ fade: edgeFade, wash }));
</script>

<CarouselPrimitive.Root
	bind:index
	bind:element
	bind:context
	{progress}
	class={styles.root({ class: className })}
	{...restProps}
/>
