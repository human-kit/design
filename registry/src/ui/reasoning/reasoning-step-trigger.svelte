<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import { formatElapsed } from '@human-kit/ui/shimmer';
	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { onMount, type ComponentProps } from 'svelte';
	import * as Shimmer from '@registry/ui/shimmer';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import StepLabel from './reasoning-step-label.svelte';
	import {
		getReasoningBlockLook,
		getReasoningLook,
		getReasoningStepLook,
		reasoningVariants
	} from './reasoning-variants';

	type Props = ComponentProps<typeof ReasoningPrimitive.StepTrigger> & {
		/** Shows the time of the step, when it is known. */
		showDuration?: boolean;
	};

	let {
		showDuration = true,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const look = getReasoningLook();
	const step = getReasoningStepLook();
	const block = getReasoningBlockLook();
	const styles = $derived(reasoningVariants(look()));
	const status = $derived(step?.status ?? 'done');
	const failed = $derived(status === 'error');
	const labels = useLabels();
	const failureId = $props.id();

	// A step with no detail opens nothing: no chevron, no fill under the pointer and no stop for
	// the Tab key. The look is in CSS, thus right on the server; the Tab order follows once every
	// part has said whether it is there.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	const unused = '[[data-reasoning-step]:not(:has([data-reasoning-step-detail]))_&]:invisible';

	/** A step shorter than a second still took time: it reads "<1s", not "0s". */
	const format = (seconds: number) => (seconds < 1 ? '<1s' : formatElapsed(seconds));

	// The words of the failure stay as they were while their line closes: by then the time is
	// counting the retry. Not state: written as the time is drawn, read as the line starts closing.
	let lastFailure = '';
	const failedAfter = (seconds: number) => (lastFailure = labels.stepFailedAfter(format(seconds)));
	const wordsLeft = () => lastFailure;
</script>

{#if block}
	<!-- The header of a tool's input or output: the frame styles it through
	     `[data-reasoning-step-input] [data-reasoning-step-trigger]`. -->
	<ReasoningPrimitive.StepTrigger
		bind:element
		class={cn('group/reasoning-step', className)}
		{...restProps}
	>
		<span class={styles.ioLabel()} dir="auto">
			{#if children}{@render children()}{:else}{block.label}{/if}
		</span>
		<ChevronDown class={styles.stepChevron()} aria-hidden="true" />
	</ReasoningPrimitive.StepTrigger>
{:else}
	<ReasoningPrimitive.StepTrigger
		bind:element
		class={styles.stepTrigger({ class: className })}
		tabindex={mounted && step && !step.openable ? -1 : undefined}
		aria-describedby={failed ? failureId : undefined}
		{...restProps}
	>
		{#if children}{@render children()}{:else}<StepLabel />{/if}
		{#if showDuration && step?.timed && status !== 'pending' && !failed}
			<Shimmer.Elapsed {format} class={styles.stepTime()} />
		{/if}
		<!-- The sign of the status: a hollow dot waiting, a check done. The running step has its
		     spinner on the mark, and keeps this place empty: without it the time stood out of its
		     column and jumped aside as the step ended. A failed step has neither time nor sign: its
		     line below says both. Words carry the status to a screen reader. -->
		{#if !failed}
			<span class={styles.stepStatus()} data-reasoning-step-status={status}>
				{#if status === 'pending'}
					<span class={styles.pending()} aria-hidden="true"></span>
					<span class="sr-only">Pending</span>
				{:else if status === 'running'}
					<span class="sr-only">Running</span>
				{:else}
					<Check aria-hidden="true" />
					<span class="sr-only">Done</span>
				{/if}
			</span>
		{/if}
		<ChevronDown class={styles.stepChevron({ class: unused })} aria-hidden="true" />
	</ReasoningPrimitive.StepTrigger>
	<!-- Always here, so it can open: a failure is never told by colour alone. -->
	<div class={styles.failureRow({ class: styles.failureText() })} data-open={failed || undefined}>
		<div>
			<span id={failureId} class={styles.failureWords()} data-reasoning-step-failure>
				{#if failed && showDuration && step?.timed}
					<Shimmer.Elapsed format={failedAfter} class="text-inherit!" />
				{:else if failed}
					{labels.stepFailed}
				{:else}
					{wordsLeft()}
				{/if}
			</span>
		</div>
	</div>
{/if}
