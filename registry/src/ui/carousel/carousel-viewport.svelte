<script lang="ts">
	import { getCarouselStyles } from './context';
	import { rubberEnds } from './gestures';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Viewport>;

	let { class: className, element = $bindable(), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
</script>

<CarouselPrimitive.Viewport
	bind:element
	class={styles().viewport({ class: className })}
	{@attach rubberEnds}
	{...restProps}
/>
