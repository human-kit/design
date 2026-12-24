<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import type { ComponentProps } from 'svelte';
	import { shimmerVariants } from './shimmer-variants';
	import StatusLabel from './shimmer-status-label.svelte';

	let {
		class: className,
		element = $bindable(null),
		children: custom,
		...restProps
	}: ComponentProps<typeof ShimmerPrimitive.Status> = $props();

	const styles = shimmerVariants();
</script>

<!--
	Each label is a span of its own, keyed on its words: the next one comes in through the kit's
	Morph, out of a light blur, and its sweep starts on a fresh pass.
-->
<ShimmerPrimitive.Status bind:element class={styles.status({ class: className })} {...restProps}>
	{#snippet children(state)}
		{#if custom}
			{@render custom(state)}
		{:else}
			<StatusLabel label={state.label} />
		{/if}
	{/snippet}
</ShimmerPrimitive.Status>
