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
		captureParts,
		crossfadeParts,
		runOutPasses,
		type Part
	} from '@registry/ui/shimmer/shimmer-settle';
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

	// The line's turn is a Shimmer's: read before the change, the old words fade out as they were
	// and the new ones fade in finished, and the passes run out once faded. A running step's new
	// label takes the same crossfade.
	let was = { streaming: reasoning.streaming, label: reasoning.label };
	let parts: Part[] = [];
	let runOut: Animation | undefined;

	$effect.pre(() => {
		const now = { streaming: reasoning.streaming, label: reasoning.label };
		if ((now.streaming === was.streaming && now.label === was.label) || !element) return;
		parts = captureParts(element);
	});

	$effect(() => {
		const now = { streaming: reasoning.streaming, label: reasoning.label };
		if (now.streaming === was.streaming && now.label === was.label) return;
		const turned = now.streaming !== was.streaming;
		was = now;
		if (!element) return;
		crossfadeParts(element, parts);
		parts = [];
		if (!turned) return;
		runOut?.cancel();
		runOut = runOutPasses(element, now.streaming);
	});

	$effect(() => () => runOut?.cancel());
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
			<!-- Its own direction: a step's label in Latin script is cut at its end on every page. -->
			<Shimmer.Text dir="auto"
				>{state.streaming ? (state.label ?? thinkingLabel) : doneLabel}</Shimmer.Text
			>
			<Shimmer.Elapsed {startedAt} {endedAt} />
		{/if}
		<!-- Part of the line's crossfade when the words change its place: left alone, it jumped onto
		     the old words as they faded. -->
		<ChevronDown class={styles.chevron()} aria-hidden="true" data-shimmer-part />
	{/snippet}
</ReasoningPrimitive.Trigger>
