<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepRetry> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<!-- Only on a step that failed. The kit's quiet button: grey under the pointer, never red. -->
<ReasoningPrimitive.StepRetry
	bind:element
	class={styles.retry({ class: className })}
	{...restProps}
>
	<RotateCcw aria-hidden="true" />
	{#if children}{@render children()}{:else}Retry{/if}
</ReasoningPrimitive.StepRetry>
