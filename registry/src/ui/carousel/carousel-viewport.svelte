<script lang="ts">
	import { getCarouselEdges, getCarouselStyles } from './context';
	import { rubberEnds } from './gestures';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Viewport>;

	let { class: className, element = $bindable(), ...restProps }: Props = $props();

	const styles = getCarouselStyles();
	const edges = getCarouselEdges();

	// Which sides cut a slide off. The viewport says it from its start, the edges stand by side.
	let left = $state(false);
	let right = $state(false);
	function watchSides(marker: HTMLElement) {
		const viewport = marker.previousElementSibling as HTMLElement;
		const read = () => {
			const horizontal = viewport.dataset.orientation === 'horizontal';
			const rtl = getComputedStyle(viewport).direction === 'rtl';
			const start = horizontal && viewport.hasAttribute('data-overflow-x-start');
			const end = horizontal && viewport.hasAttribute('data-overflow-x-end');
			left = rtl ? end : start;
			right = rtl ? start : end;
		};
		const changed = new MutationObserver(read);
		changed.observe(viewport, {
			attributeFilter: ['data-overflow-x-start', 'data-overflow-x-end', 'data-orientation']
		});
		read();
		return () => changed.disconnect();
	}
</script>

<CarouselPrimitive.Viewport
	bind:element
	class={styles().viewport({ class: className })}
	{@attach rubberEnds}
	{...restProps}
/>
{#if edges().fade}
	<span hidden {@attach watchSides}></span>
	<ScrollEdge.Root
		side="left"
		more={left}
		wash={edges().wash}
		blur={14}
		class={styles().edgeStart()}
	/>
	<ScrollEdge.Root
		side="right"
		more={right}
		wash={edges().wash}
		blur={14}
		class={styles().edgeEnd()}
	/>
{/if}
