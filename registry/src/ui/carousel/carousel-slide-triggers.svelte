<script lang="ts">
	import { getCarouselStyles, setThumbnails } from './context';
	import { countStops, thumbnailRing } from './gestures';
	import SlideTrigger from './carousel-slide-trigger.svelte';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.SlideTriggers> & {
		/** A strip of pictures in place of the dots: give each trigger its picture. */
		thumbnails?: boolean;
	};

	let {
		thumbnails = false,
		class: className,
		children: trigger,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const styles = getCarouselStyles();
	setThumbnails(() => thumbnails);
</script>

<CarouselPrimitive.SlideTriggers
	bind:element
	class={styles().triggers({
		class: [thumbnails && styles().thumbnails(), className]
	})}
	{@attach thumbnails ? thumbnailRing : countStops}
	{...restProps}
>
	{#snippet children(stop)}
		{#if trigger}
			{@render trigger(stop)}
		{:else}
			<SlideTrigger index={stop.index} />
		{/if}
	{/snippet}
</CarouselPrimitive.SlideTriggers>
