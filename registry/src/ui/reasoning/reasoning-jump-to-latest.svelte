<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.JumpToLatest> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<!--
	A shelf of no height, stuck to the foot of the scroller: the pill floats over the last lines
	while the reader is up the text, and goes once the text shows its end again.
-->
<div class={styles.jump()}>
	<ReasoningPrimitive.JumpToLatest
		bind:element
		class={styles.jumpButton({ class: className })}
		{...restProps}
	>
		<ArrowDown aria-hidden="true" />
		{#if children}{@render children()}{:else}Jump to latest{/if}
	</ReasoningPrimitive.JumpToLatest>
</div>
