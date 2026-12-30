<script lang="ts">
	import {
		scrollAreaVariants,
		splitScrollAreaClass,
		type ScrollAreaOrientation
	} from './scroll-area-variants';
	import { cn } from '@registry/lib/utils';
	import Scrollbar from './scroll-area-scrollbar.svelte';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';
	import type { ComponentProps } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'style'> & {
		style?: string;
		/** Classes for the area. Padding and layout go to the content, the rest to the box. */
		class?: string;
		/** Classes for the content inside the scroller, for what `class` cannot tell apart. */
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
		/** The state of the scroll: what overflows, and toward which side. */
		context?: ComponentProps<typeof ScrollAreaPrimitive.Root>['context'];
	};

	let {
		orientation = 'vertical',
		fade = false,
		label,
		visibility = 'scroll',
		element = $bindable(null),
		context = $bindable(),
		class: className,
		contentClass,
		children,
		...restProps
	}: Props = $props();

	const styles = $derived(
		scrollAreaVariants({ fade: fade && orientation !== 'both' ? orientation : 'none' })
	);
	const classes = $derived(splitScrollAreaClass(className));

	// `data-more-start` and `data-more-end`, along the area's own direction.
	const horizontal = $derived(orientation === 'horizontal');
	const moreStart = $derived(horizontal ? context?.overflowXStart : context?.overflowYStart);
	const moreEnd = $derived(horizontal ? context?.overflowXEnd : context?.overflowYEnd);
</script>

<ScrollAreaPrimitive.Root
	bind:context
	{orientation}
	{visibility}
	class={styles.root({ class: classes.box })}
>
	<ScrollAreaPrimitive.Viewport
		bind:element
		aria-label={label}
		data-more-start={moreStart || undefined}
		data-more-end={moreEnd || undefined}
		class={styles.viewport({ class: classes.viewport })}
		contentClass={cn(styles.content(), classes.content, contentClass)}
		{...restProps}
	>
		{@render children?.()}
	</ScrollAreaPrimitive.Viewport>
	{#if orientation !== 'horizontal'}
		<Scrollbar orientation="vertical" />
	{/if}
	{#if orientation !== 'vertical'}
		<Scrollbar orientation="horizontal" />
	{/if}
</ScrollAreaPrimitive.Root>
