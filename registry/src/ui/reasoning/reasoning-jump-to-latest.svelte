<script lang="ts">
	import { Reasoning as ReasoningPrimitive, useReasoningContext } from '@human-kit/ui/reasoning';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.JumpToLatest> = $props();

	const reasoning = useReasoningContext('Reasoning.JumpToLatest');
	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));

	// "Latest" is what a run is still writing. A finished text opened at its top has none, and the
	// pill only covered it: it is offered during a run, and after one only to a reader still up
	// the text, until they reach the end or close it.
	// svelte-ignore state_referenced_locally
	let offered = $state(reasoning.streaming);
	$effect(() => {
		if (reasoning.streaming) offered = true;
		else if (reasoning.atBottom || !reasoning.open) offered = false;
	});
</script>

<!--
	A shelf of no height, stuck to the foot of the scroller: the pill floats over the last lines
	while the reader is up the text, and goes once the text shows its end again.
-->
{#if offered}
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
{/if}
