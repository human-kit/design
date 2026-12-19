<script lang="ts">
	import {
		Reasoning as ReasoningPrimitive,
		useReasoningContext,
		type ReasoningTriggerState
	} from '@human-kit/ui/reasoning';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps, Snippet } from 'svelte';
	import * as Shimmer from '@registry/ui/shimmer';
	import { SHIMMER_DURATION } from '@registry/ui/shimmer';
	import {
		SETTLE_DURATION,
		SETTLE_EASING,
		captureTexts,
		crossfadeTexts,
		finishPasses,
		type TextPlace
	} from '@registry/ui/shimmer/shimmer-settle';
	import { play, snapshot, type MorphSnapshot } from '@registry/ui/morph';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	type Props = Omit<ComponentProps<typeof ReasoningPrimitive.Trigger>, 'children'> & {
		/**
		 * The status line. Without it: "Thinking" (or the running step's label) and the seconds
		 * while it streams, "Thought for 12s" once it ends.
		 */
		children?: Snippet<[ReasoningTriggerState]>;
		/** The words while it streams and no step runs. */
		thinkingLabel?: string;
		/** The words before the time, once it ends. */
		doneLabel?: string;
		/** The start of the run, for a run that ended before the page loaded. */
		startedAt?: Date | number;
		/** The end of the run, for a run that ended before the page loaded. */
		endedAt?: Date | number;
	};

	let {
		children: line,
		thinkingLabel = 'Thinking',
		doneLabel = 'Thought for',
		startedAt,
		endedAt,
		duration = SHIMMER_DURATION,
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const reasoning = useReasoningContext('Reasoning.Trigger');
	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));

	// The line's turn is composed, as a Shimmer's: measured before the change, then its width eases
	// through the Morph, the words crossfade and the passes in progress run out. A running step's
	// new label takes the same crossfade.
	let was = { streaming: reasoning.streaming, label: reasoning.label };
	let before: MorphSnapshot | null = null;
	let texts: TextPlace[] = [];

	$effect.pre(() => {
		const now = { streaming: reasoning.streaming, label: reasoning.label };
		if ((now.streaming === was.streaming && now.label === was.label) || !element) return;
		before = snapshot(element);
		texts = captureTexts(element);
	});

	$effect(() => {
		const now = { streaming: reasoning.streaming, label: reasoning.label };
		if (now.streaming === was.streaming && now.label === was.label) return;
		const turned = now.streaming !== was.streaming;
		was = now;
		if (!element) return;
		if (before) play(element, before, { duration: SETTLE_DURATION, easing: SETTLE_EASING });
		crossfadeTexts(element, texts);
		const status = element.closest<HTMLElement>('[data-reasoning-status]');
		if (turned && status) finishPasses(status, now.streaming);
		before = null;
		texts = [];
	});
</script>

<!-- The primitive wraps the button in the Shimmer's live region: the line is read once a change. -->
<ReasoningPrimitive.Trigger
	bind:element
	{duration}
	class={styles.trigger({ class: className })}
	{...restProps}
>
	{#snippet children(state)}
		{#if line}
			{@render line(state)}
		{:else}
			<Shimmer.Text>{state.streaming ? (state.label ?? thinkingLabel) : doneLabel}</Shimmer.Text>
			<Shimmer.Elapsed {startedAt} {endedAt} />
		{/if}
		<ChevronDown class={styles.chevron()} aria-hidden="true" />
	{/snippet}
</ReasoningPrimitive.Trigger>
