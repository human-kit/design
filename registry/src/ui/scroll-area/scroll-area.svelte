<script lang="ts">
	import { scrollAreaVariants, type ScrollAreaOrientation } from './scroll-area-variants';
	import Scrollbar from './scroll-area-scrollbar.svelte';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		/** Classes for the box: its size, corners and surface. */
		class?: string;
		/** Classes for the content inside the scroller: its padding and layout. */
		contentClass?: string;
		orientation?: ScrollAreaOrientation;
		/** Thins the content out at an edge it goes on past. Not for `both`. */
		fade?: boolean;
		/** The region's name, read when the keyboard reaches it. */
		label?: string;
		/** When the bar shows: while there is more, under the pointer, while scrolling, or always. */
		visibility?: 'auto' | 'hover' | 'scroll' | 'always';
		/** The scrolling element. */
		element?: HTMLDivElement | null;
	};

	let {
		orientation = 'vertical',
		fade = false,
		label,
		visibility = 'auto',
		element = $bindable(null),
		class: className,
		contentClass,
		children,
		...restProps
	}: Props = $props();

	const styles = $derived(
		scrollAreaVariants({ fade: fade && orientation !== 'both' ? orientation : 'none' })
	);
</script>

<ScrollAreaPrimitive.Root {orientation} {visibility} class={styles.root({ class: className })}>
	<ScrollAreaPrimitive.Viewport
		bind:element
		aria-label={label}
		class={styles.viewport()}
		{...restProps}
	>
		<!-- Workaround: the primitive's own content box takes no class. -->
		<div class={contentClass}>{@render children?.()}</div>
	</ScrollAreaPrimitive.Viewport>
	{#if orientation !== 'horizontal'}
		<Scrollbar orientation="vertical" />
	{/if}
	{#if orientation !== 'vertical'}
		<Scrollbar orientation="horizontal" />
	{/if}
</ScrollAreaPrimitive.Root>
