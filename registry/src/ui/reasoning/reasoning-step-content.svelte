<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import { untrack, type ComponentProps } from 'svelte';
	import { getReasoningLook, getReasoningStepLook, reasoningVariants } from './reasoning-variants';

	let {
		forceMount = true,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepContent> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));

	const step = getReasoningStepLook();
	$effect(() => untrack(() => step?.addDetail()));
</script>

<!-- Kept in the page while closed, as the Collapsible's panel: it opens with its motion. -->
<ReasoningPrimitive.StepContent
	bind:element
	{forceMount}
	class={styles.stepContent()}
	data-reasoning-step-detail
	{...restProps}
>
	<div class={styles.stepDetail({ class: className })}>
		{@render children?.()}
	</div>
</ReasoningPrimitive.StepContent>
