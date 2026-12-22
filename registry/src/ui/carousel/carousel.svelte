<script lang="ts">
	import { setCarouselStyles } from './context';
	import { carouselVariants } from './carousel-variants';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Root> & {
		/** Fades the slides that are cut off at a side. */
		edgeFade?: boolean;
		/** Keeps the arrows in view on a touch device too. */
		touchArrows?: boolean;
	};

	let {
		edgeFade = false,
		touchArrows = false,
		progress = true,
		class: className,
		index = $bindable(),
		element = $bindable(),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(carouselVariants({ edgeFade, touchArrows }));
	setCarouselStyles(() => styles);
</script>

<CarouselPrimitive.Root
	bind:index
	bind:element
	bind:context
	{progress}
	class={styles.root({ class: className })}
	{...restProps}
/>
