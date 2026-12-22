<script lang="ts">
	import { getCarouselStyles } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Next>;

	let { class: className, children, element = $bindable(null), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
</script>

<CarouselPrimitive.Next bind:element class={styles().next({ class: className })} {...restProps}>
	{#if children}
		{@render children()}
	{:else}
		<ChevronRight class="rtl:rotate-180" aria-hidden="true" />
	{/if}
</CarouselPrimitive.Next>
