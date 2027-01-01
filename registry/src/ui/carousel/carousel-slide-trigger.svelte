<script lang="ts">
	import { getCarouselProgress, getCarouselStyles, getThumbnails } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.SlideTrigger>;

	let { index, class: className, children, element = $bindable(), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
	const thumbnails = getThumbnails();
	const progress = getCarouselProgress();
</script>

<CarouselPrimitive.SlideTrigger
	{index}
	bind:element
	class={thumbnails?.()
		? styles().thumbnail({ class: className })
		: styles().dot({ class: className })}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<!-- One mark glides over all the dots: the first target holds it. -->
		{#if index === 0 && progress()}
			<span class={styles().glider()} data-carousel-glider aria-hidden="true">
				<span class={styles().gliderBar()}></span>
			</span>
		{/if}
		<span class={styles().mark({ class: !progress() && styles().markAlone() })}></span>
	{/if}
</CarouselPrimitive.SlideTrigger>
