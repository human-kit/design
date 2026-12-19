<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		forceMount = true,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepContent> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<!-- Kept in the page while closed, as the Collapsible's panel: it opens with its motion. -->
<ReasoningPrimitive.StepContent
	bind:element
	{forceMount}
	class={styles.stepContent()}
	{...restProps}
>
	<div class={styles.stepDetail({ class: className })}>
		{@render children?.()}
	</div>
</ReasoningPrimitive.StepContent>
