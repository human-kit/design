<script lang="ts">
	import { getCarouselStyles } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Previous>;

	let { class: className, children, element = $bindable(null), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
</script>

<CarouselPrimitive.Previous
	bind:element
	class={styles().previous({ class: className })}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<ChevronLeft class="rtl:rotate-180" aria-hidden="true" />
	{/if}
</CarouselPrimitive.Previous>
