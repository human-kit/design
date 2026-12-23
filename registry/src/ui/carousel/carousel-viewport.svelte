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

	// Which sides really cut a slide: one aligned to a side, or out past it, is not cut.
	let left = $state(false);
	let right = $state(false);
	function watchSides(viewport: HTMLElement) {
		let frame = 0;
		// The effect of a side is cut to the shape of the slide it cuts, corners and all: the
		// slide beside it stays sharp, and no colour spreads past the slide.
		function shape(side: 'left' | 'right', edge: number) {
			const box = viewport.parentElement!.querySelector(`:scope > [data-scroll-edge="${side}"]`);
			const effect = box?.querySelector<HTMLElement>('[data-scroll-edge-effect]');
			if (!box || !effect) return false;
			let clip = 'inset(50%)';
			let cut = false;
			for (const slide of viewport.querySelectorAll('[data-carousel-item] > *')) {
				const rect = slide.getBoundingClientRect();
				if (rect.left > edge - 1 || rect.right < edge + 1) continue;
				const to = effect.getBoundingClientRect();
				const inset = [
					rect.top - to.top,
					to.right - rect.right,
					to.bottom - rect.bottom,
					rect.left - to.left
				];
				const round = getComputedStyle(slide).borderRadius;
				clip = `inset(${inset.map((px) => `${px}px`).join(' ')} round ${round})`;
				cut = true;
				break;
			}
			(box as HTMLElement).style.setProperty('--edge-clip', clip);
			return cut;
		}
		function read() {
			frame = 0;
			if (viewport.dataset.orientation !== 'horizontal') return void (left = right = false);
			const view = viewport.getBoundingClientRect();
			left = shape('left', view.left);
			right = shape('right', view.right);
		}
		const later = () => (frame ||= requestAnimationFrame(read));
		viewport.addEventListener('scroll', later, { passive: true });
		const resized = new ResizeObserver(later);
		resized.observe(viewport);
		// Slides that come, go or are moved by their style, as a pull past an end does.
		const changed = new MutationObserver(later);
		changed.observe(viewport, {
			subtree: true,
			childList: true,
			attributeFilter: ['style', 'data-orientation']
		});
		later();
		return () => {
			cancelAnimationFrame(frame);
			viewport.removeEventListener('scroll', later);
			resized.disconnect();
			changed.disconnect();
		};
	}
</script>

<CarouselPrimitive.Viewport
	bind:element
	class={styles().viewport({ class: className })}
	{@attach rubberEnds}
	{@attach edges().fade && watchSides}
	{...restProps}
/>
{#if edges().fade}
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
