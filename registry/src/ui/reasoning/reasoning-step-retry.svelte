<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { getReasoningLook, getReasoningStepLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepRetry> = $props();

	const look = getReasoningLook();
	const step = getReasoningStepLook();
	const labels = useLabels();
	const styles = $derived(reasoningVariants(look()));
	const failed = $derived(step?.status === 'error');
	// Whether the step has failed at all: only then is there a button to see off.
	let seen = false;
	const hasFailed = $derived((seen ||= failed));
</script>

{#snippet face()}
	<RotateCcw aria-hidden="true" />
	{#if children}{@render children()}{:else}{labels.retry}{/if}
{/snippet}

<!-- Only on a step that failed, under its label beside the words. The kit's quiet button: grey
     under the pointer, never red. -->
<div class={styles.failureRow({ class: styles.retryCell() })} data-open={failed || undefined}>
	<div>
		<ReasoningPrimitive.StepRetry
			bind:element
			class={styles.retry({ class: className })}
			{...restProps}
		>
			{@render face()}
		</ReasoningPrimitive.StepRetry>
		<!-- The primitive takes its button away as the retry starts: a picture of it stays while
		     the line closes. -->
		<!-- `hasFailed` first: it is only worked out when read, and must be while the step fails. -->
		{#if hasFailed && !failed}
			<span class={styles.retry({ class: className })} aria-hidden="true">{@render face()}</span>
		{/if}
	</div>
</div>
