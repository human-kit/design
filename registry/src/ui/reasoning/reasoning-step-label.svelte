<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import { shimmerVariants } from '@registry/ui/shimmer';
	import {
		getReasoningLook,
		getReasoningStepLook,
		reasoningStatus,
		reasoningVariants
	} from './reasoning-variants';

	let {
		class: className,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepLabel> = $props();

	const look = getReasoningLook();
	const step = getReasoningStepLook();
	const styles = $derived(reasoningVariants(look()));
	const tone = $derived(reasoningStatus({ status: step?.status ?? 'done' }));
	const shimmer = shimmerVariants();
</script>

<!-- A Shimmer's text: the sweep crosses it while the step runs, and it settles with the step. -->
<ReasoningPrimitive.StepLabel
	bind:element
	class={shimmer.text({ class: [styles.stepLabel(), tone.label(), className] })}
	{...restProps}
/>
