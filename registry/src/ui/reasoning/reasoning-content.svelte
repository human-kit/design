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
</script>

<!--
	Kept in the page while closed (the primitive's `forceMount`), hidden: a page drawn on the server
	already holds the reasoning, the running step still names the line, and the scroll stays.
-->
<ReasoningPrimitive.Content bind:element class={styles.content()} style={height} {...restProps}>
	<div class={styles.body({ class: className })}>
		{@render children?.()}
	</div>
</ReasoningPrimitive.Content>
