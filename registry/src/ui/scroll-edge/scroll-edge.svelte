<script lang="ts">
	import {
		scrollEdgeVariants,
		type ScrollEdgePosition,
		type ScrollEdgeSide,
		type ScrollEdgeVariant,
		type ScrollEdgeWash
	} from './scroll-edge-variants';
	import { watchScrollEdge } from './watch-scroll-edge';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		class?: string;
		/**
		 * `blur` blurs the content as it washes away. `fade` only washes it, with nothing to draw
		 * again on each frame of the scroll.
		 */
		variant?: ScrollEdgeVariant;
		/** The edge it stands on. */
		side?: ScrollEdgeSide;
		/**
		 * `sticky` goes inside what scrolls, first of its content for `top` and `left`, last for
		 * `bottom` and `right`. `fixed` stands on the viewport's edge, over the page's scroll.
		 */
		position?: ScrollEdgePosition;
		/**
		 * How far the effect reaches from the edge, a CSS length or a percentage of the box of what
		 * it holds. Unset: that box (`100%`), or `2.5rem` with no children, where a longer one
		 * would hide rows for nothing.
		 */
		size?: string;
		/** The blur at the edge, in px, with `variant="blur"`. */
		blur?: number;
		/** The surface it stands on: the content washes into its colour. */
		wash?: ScrollEdgeWash;
		/**
		 * `scroll` shows the effect only while the content goes on past the edge. `always` shows it
		 * with no scroll to follow, as over a canvas.
		 */
		show?: 'scroll' | 'always';
		element?: HTMLDivElement | null;
		/**
		 * Says whether the content goes on past the edge, for what the edge cannot read itself: it
		 * stands over the scroller and not inside it. It eases in and out with this.
		 */
		more?: boolean;
	};

	let {
		variant = 'blur',
		side = 'top',
		position = 'sticky',
		size,
		blur,
		wash = 'canvas',
		show = 'scroll',
		element = $bindable(null),
		more: told,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const styles = $derived(scrollEdgeVariants({ side, position, wash, holds: !!children }));

	// Whether the content goes on past the edge (theme.css). Where CSS reads the scroll, only whether
	// there is anything to scroll. Unset on the server, where the look is that of a page at its start.
	let watched = $state<boolean>();

	$effect(() => {
		if (!element || show === 'always' || told !== undefined) return;
		const follow = !CSS.supports('animation-timeline: scroll()');
		return watchScrollEdge(element, side, position, (next) => (watched = next), follow);
	});
</script>

<div
	bind:this={element}
	data-scroll-edge={side}
	data-variant={variant}
	data-surface={wash}
	data-show={show}
	data-holds={children ? '' : undefined}
	data-position={position}
	data-more={told ?? watched}
	data-told={told !== undefined || undefined}
	style:--scroll-edge-size={size}
	style:--scroll-edge-blur={blur === undefined ? undefined : `${blur}px`}
	class={styles.root({ class: className })}
	{...restProps}
>
	<!-- The effect, behind what the box holds: nothing to read and nothing to press. -->
	<div data-scroll-edge-effect class={styles.effect()} aria-hidden="true">
		{#if variant === 'blur'}
			<div data-pane="1"></div>
			<div data-pane="2"></div>
			<div data-pane="3"></div>
			<div data-pane="4"></div>
			<div data-pane="5"></div>
			<div data-pane="6"></div>
		{/if}
		<div data-wash></div>
	</div>
	{@render children?.()}
</div>
