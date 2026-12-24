<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.Steps> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<!-- Back over the rail: each step's mark stands on it, its label where the text starts. -->
<ReasoningPrimitive.Steps bind:element class={styles.steps({ class: className })} {...restProps} />
