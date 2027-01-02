<script lang="ts">
	import {
		scrollAreaVariants,
		splitScrollAreaClass,
		type ScrollAreaOrientation
	} from './scroll-area-variants';
	import { cn } from '@registry/lib/utils';
	import Scrollbar from './scroll-area-scrollbar.svelte';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { handOn } from '@registry/lib/scroll-under';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';
	import { markFits } from '@registry/lib/mark-fits';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'style'> & {
		style?: string;
		/** Classes for the area. Padding and layout go to the content, the rest to the box. */
		class?: string;
		/** Classes for the content inside the scroller, for what `class` cannot tell apart. */
		contentClass?: string;
		orientation?: ScrollAreaOrientation;
		/**
		 * Floats over the top of the area, which runs under it: the content starts clear of it,
		 * blurs away behind it as it scrolls, and a wheel or a drag on it scrolls the area. Not
		 * for `horizontal`.
		 */
		header?: Snippet;
		/** The same at the bottom. */
		footer?: Snippet;
		/**
		 * The room something outside the area takes over its top, a CSS length: what `header`
		 * does for one that is not the area's own, with no script.
		 */
		insetTop?: string;
		insetBottom?: string;
		/** The surface the area stands on: its content washes into its colour at the ends. */
		wash?: ComponentProps<typeof ScrollEdge.Root>['wash'];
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
		header,
		footer,
		insetTop,
		insetBottom,
		wash,
		...restProps
	}: Props = $props();

	// With an end that something stands over, an edge takes it in the content: no `fade` there.
	const top = $derived(orientation !== 'horizontal' && !!(header || insetTop));
	const bottom = $derived(orientation !== 'horizontal' && !!(footer || insetBottom));
	const edged = $derived(top || bottom);

	const styles = $derived(
		scrollAreaVariants({
			fade: fade && orientation !== 'both' && !edged ? orientation : 'none'
		})
	);
	const classes = $derived(splitScrollAreaClass(className));
	const inner = $derived(cn(styles.content(), classes.content, contentClass));

	// `header` and `footer` stand one before and one after the viewport, which is pulled under
	// them by their height, measured. Until then, as on the server, the three stand in a column,
	// and at rest the content is where it will be.
	let headerHeight = $state(0);
	let footerHeight = $state(0);
	const clearTop = $derived(header ? headerHeight && `${headerHeight}px` : insetTop);
	const clearBottom = $derived(footer ? footerHeight && `${footerHeight}px` : insetBottom);
	const css = (declarations: Record<string, string | number | undefined>) =>
		Object.entries(declarations)
			.filter(([, value]) => value)
			.map(([name, value]) => `${name}:${value}`)
			.join(';') || undefined;

	const float: Attachment<HTMLElement> = (node) =>
		handOn(
			node,
			node.parentElement!.querySelector<HTMLElement>(':scope > [data-scroll-area-viewport]')!,
			() => true
		);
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
	style={css({ '--scroll-bar-top': clearTop, '--scroll-bar-bottom': clearBottom })}
>
	<!-- Before and after the viewport, thus the keyboard goes as the eye does. -->
	{#if top && header}
		<div
			bind:offsetHeight={headerHeight}
			class="shrink-0"
			data-floats="top"
			data-pass=""
			{@attach float}
		>
			{@render header()}
		</div>
	{/if}
	<ScrollAreaPrimitive.Viewport
		{@attach fade && !edged && orientation !== 'both' && markFits}
		bind:element
		aria-label={label}
		data-more-start={moreStart || undefined}
		data-more-end={moreEnd || undefined}
		data-scroll-under={[clearTop && 'top', clearBottom && 'bottom'].filter(Boolean).join(' ') ||
			undefined}
		class={styles.viewport({ class: classes.viewport })}
		contentClass={edged ? 'flex min-h-full flex-col rounded-[inherit]' : inner}
		style={css({
			'margin-top': headerHeight && `-${headerHeight}px`,
			'margin-bottom': footerHeight && `-${footerHeight}px`,
			'--scroll-edge-clear-top': clearTop,
			'--scroll-edge-clear-bottom': clearBottom
		})}
		{...restProps}
	>
		{#if edged}
			<!-- A box of its own for what the area holds, so its layout does not reach the edges. -->
			{#if top}<ScrollEdge.Root {wash} />{/if}
			<div class={cn(inner, 'isolate min-h-0 flex-auto')}>{@render children?.()}</div>
			{#if bottom}<ScrollEdge.Root side="bottom" {wash} />{/if}
		{:else}
			{@render children?.()}
		{/if}
	</ScrollAreaPrimitive.Viewport>
	{#if bottom && footer}
		<div
			bind:offsetHeight={footerHeight}
			class="shrink-0"
			data-floats="bottom"
			data-pass=""
			{@attach float}
		>
			{@render footer()}
		</div>
	{/if}
	{#if orientation !== 'horizontal'}
		<Scrollbar orientation="vertical" />
	{/if}
	{#if orientation !== 'vertical'}
		<Scrollbar orientation="horizontal" />
	{/if}
</ScrollAreaPrimitive.Root>
