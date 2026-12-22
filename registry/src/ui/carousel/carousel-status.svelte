<script lang="ts">
	import { getCarouselStyles } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Status>;

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
</script>

<CarouselPrimitive.Status
	bind:element
	class={styles().status({ class: className })}
	{...restProps}
/>
