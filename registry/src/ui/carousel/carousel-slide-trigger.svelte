<script lang="ts">
	import { getCarouselStyles, getThumbnails } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.SlideTrigger>;

	let { class: className, children, element = $bindable(null), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
	const thumbnails = getThumbnails();
</script>

<CarouselPrimitive.SlideTrigger
	bind:element
	class={thumbnails?.()
		? styles().thumbnail({ class: className })
		: styles().dot({ class: className })}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<span class={styles().mark()}></span>
	{/if}
</CarouselPrimitive.SlideTrigger>
