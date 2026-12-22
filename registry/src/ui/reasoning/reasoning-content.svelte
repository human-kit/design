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
	// fits under the tallest height has nothing to scroll: mark it, and no bar is drawn.
	let body = $state<HTMLDivElement | null>(null);
	$effect(() => {
		const panel = element;
		const inner = body;
		if (!panel || !inner) return;
		const observer = new ResizeObserver(() => {
			const max = getComputedStyle(panel).maxHeight;
			panel.toggleAttribute(
				'data-fits',
				max.endsWith('px') && inner.offsetHeight <= Math.ceil(parseFloat(max))
			);
		});
		observer.observe(inner);
		return () => observer.disconnect();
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
