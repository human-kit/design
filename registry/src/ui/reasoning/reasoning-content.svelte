<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	type Props = ComponentProps<typeof ReasoningPrimitive.Content> & {
		/** The tallest the content grows before it scrolls, as a CSS length. */
		maxHeight?: string;
	};

	let {
		maxHeight = '16rem',
		style,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
	const height = $derived(`--reasoning-max-height: ${maxHeight}` + (style ? `; ${style}` : ''));

	// The height eases behind what it holds, which for a moment reads as overflow: a scrollbar
	// flashed on every open and on every step opened, and the words reflowed under it. Text that
	// fits has nothing to scroll: mark it, no bar is drawn and the page scrolls from it. It fits
	// unless the height the panel eases to is short of its text: any `maxHeight` is then right.
	let body = $state<HTMLDivElement | null>(null);
	$effect(() => {
		const panel = element;
		const inner = body;
		if (!panel || !inner) return;
		let frame = 0;
		// `later`: once the primitive has had a frame to measure what changed, or an ease has ended.
		function judge(panel: HTMLElement, later = false) {
			const motion = panel
				.getAnimations()
				.find((each) => each instanceof CSSTransition && each.transitionProperty === 'height');
			const time = motion?.currentTime ?? 0;
			const top = panel.scrollTop;
			// To the end of the ease, read, and back: nothing is painted in between.
			if (motion) motion.currentTime = Number(motion.effect?.getComputedTiming().endTime) - 0.01;
			// No height while closed, or as it closes: the last answer stands.
			if (panel.clientHeight) {
				// The height the primitive asks for. It comes a moment after the text grows, thus until
				// then, and while the panel eases to it, a panel that gets all of it is not short,
				// whatever it holds by now. After that only what it holds counts: a height that is short
				// of the text must not take its scroll away.
				const asked = parseFloat(panel.style.getPropertyValue('--collapsible-panel-height'));
				panel.toggleAttribute(
					'data-fits',
					panel.scrollHeight - panel.clientHeight <= 1 ||
						((!later || !!motion) && panel.clientHeight >= asked - 1)
				);
			}
			if (motion) {
				motion.currentTime = time;
				// The taller height of the read can move the scroll up.
				if (panel.scrollTop !== top) panel.scrollTop = top;
			}
		}
		// Now, for the first frame of an open, and a frame later, when the panel has its new height.
		const observer = new ResizeObserver(() => {
			judge(panel);
			frame ||= requestAnimationFrame(() => {
				frame = 0;
				judge(panel, true);
			});
		});
		observer.observe(inner);
		observer.observe(panel);
		// The last frame of an ease can change no size.
		const settle = () => judge(panel, true);
		panel.addEventListener('transitionend', settle);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			panel.removeEventListener('transitionend', settle);
		};
	});
</script>

<!--
	Kept in the page while closed (the primitive's `forceMount`), hidden: a page drawn on the server
	already holds the reasoning, the running step still names the line, and the scroll stays.
-->
<ReasoningPrimitive.Content bind:element class={styles.content()} style={height} {...restProps}>
	<div bind:this={body} class={styles.body({ class: className })}>
		{@render children?.()}
	</div>
</ReasoningPrimitive.Content>
