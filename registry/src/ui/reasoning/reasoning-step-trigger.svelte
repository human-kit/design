<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import { formatElapsed } from '@human-kit/ui/shimmer';
	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import { onMount, type ComponentProps } from 'svelte';
	import * as Shimmer from '@registry/ui/shimmer';
	import { cn } from '@registry/lib/utils';
	import StepLabel from './reasoning-step-label.svelte';
	import {
		getReasoningBlockLook,
		getReasoningLook,
		getReasoningStepLook,
		reasoningStatus,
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
	const tone = $derived(reasoningStatus({ status }));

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
</script>

{#if block}
	<!-- The header of a tool's input or output: the frame styles it through
	     `[data-reasoning-step-input] [data-reasoning-step-trigger]`. -->
	<ReasoningPrimitive.StepTrigger
		bind:element
		class={cn('group/reasoning-step', className)}
		{...restProps}
	>
		<span class={styles.ioLabel()}>
			{#if children}{@render children()}{:else}{block.label}{/if}
		</span>
		<ChevronDown class={styles.stepChevron()} aria-hidden="true" />
	</ReasoningPrimitive.StepTrigger>
{:else}
	<ReasoningPrimitive.StepTrigger
		bind:element
		class={styles.stepTrigger({ class: [tone.trigger(), className] })}
		tabindex={mounted && step && !step.openable ? -1 : undefined}
		{...restProps}
	>
		{#if children}{@render children()}{:else}<StepLabel />{/if}
		{#if showDuration && step?.timed && status !== 'pending'}
			<Shimmer.Elapsed {format} class={styles.stepTime()} />
		{/if}
		<!-- The sign of the status: a hollow dot waiting, a check done, the alert on an error. The
		     running step has its spinner on the mark, and keeps this place empty: without it the time
		     stood out of its column and jumped aside as the step ended. Words carry the status to a
		     screen reader. -->
		<span class={styles.stepStatus({ class: tone.sign() })} data-reasoning-step-status={status}>
			{#if status === 'pending'}
				<span class={styles.pending()} aria-hidden="true"></span>
				<span class="sr-only">Pending</span>
			{:else if status === 'error'}
				<CircleAlert aria-hidden="true" />
				<span class="sr-only">Failed</span>
			{:else if status === 'running'}
				<span class="sr-only">Running</span>
			{:else}
				<Check aria-hidden="true" />
				<span class="sr-only">Done</span>
			{/if}
		</span>
		<ChevronDown class={styles.stepChevron({ class: unused })} aria-hidden="true" />
	</ReasoningPrimitive.StepTrigger>
{/if}
