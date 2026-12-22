<script lang="ts">
	import {
		scrollEdgeVariants,
		type ScrollEdgePosition,
		type ScrollEdgeSide,
		type ScrollEdgeWash
	} from './scroll-edge-variants';
	import { watchScrollEdge } from './watch-scroll-edge';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		class?: string;
		/** The edge it stands on. */
		side?: ScrollEdgeSide;
		/**
		 * `sticky` goes inside what scrolls, first of its content for `top` and `left`, last for
		 * `bottom` and `right`. `fixed` stands on the viewport's edge, over the page's scroll.
		 */
		position?: ScrollEdgePosition;
		/** How far the effect reaches from the edge, a CSS length. Never short of what it holds. */
		size?: string;
		/** The blur at the edge, in px. 0 leaves the wash alone. */
		blur?: number;
		/** The surface it stands on: the content washes into its colour. */
		wash?: ScrollEdgeWash;
		element?: HTMLDivElement | null;
		/**
		 * Says whether the content goes on past the edge, for what the edge cannot read itself: it
		 * stands over the scroller and not inside it. It eases in and out with this.
		 */
		more?: boolean;
	};

	let {
		side = 'top',
		position = 'sticky',
		size,
		blur,
		wash = 'canvas',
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
		if (!element || told !== undefined) return;
		const follow = !CSS.supports('animation-timeline: scroll()');
		return watchScrollEdge(element, side, position, (next) => (watched = next), follow);
	});
</script>

<div
	bind:this={element}
	data-scroll-edge={side}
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
		<div data-pane="1"></div>
		<div data-pane="2"></div>
		<div data-pane="3"></div>
		<div data-pane="4"></div>
		<div data-wash></div>
	</div>
	{@render children?.()}
</div>
