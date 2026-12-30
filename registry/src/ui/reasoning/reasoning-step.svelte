<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import type { ComponentProps, Snippet } from 'svelte';
	import { reasoningIconOf } from './reasoning-icons';
	import {
		getReasoningLook,
		reasoningStatus,
		reasoningVariants,
		setReasoningStepLook
	} from './reasoning-variants';

	type Props = ComponentProps<typeof ReasoningPrimitive.Step> & {
		/** A mark of its own in place of the kind's icon. */
		icon?: Snippet;
	};

	let {
		kind,
		status = 'done',
		duration,
		startedAt,
		icon,
		open = $bindable(),
		class: className,
		children: content,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	let details = $state(0);

	setReasoningStepLook({
		get kind() {
			return kind;
		},
		get status() {
			return status;
		},
		get timed() {
			return duration !== undefined || startedAt !== undefined;
		},
		get openable() {
			return details > 0;
		},
		addDetail() {
			details += 1;
			return () => (details -= 1);
		}
	});

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
	const tone = $derived(reasoningStatus({ status }));
	const Icon = $derived(reasoningIconOf(kind));
</script>

<ReasoningPrimitive.Step
	bind:open
	bind:element
	{kind}
	{status}
	{duration}
	{startedAt}
	class={styles.step({ class: className })}
	{...restProps}
>
	{#snippet children(state)}
		<!-- The mark on the rail: decoration, the label and its signs say the same in words. -->
		<span class={styles.markBox()} aria-hidden="true">
			<span class={styles.mark({ class: tone.mark() })} data-reasoning-step-mark={state.status}>
				{#if state.status === 'running'}
					<LoaderCircle class={styles.spinner()} />
				{:else if icon}
					{@render icon()}
				{:else}
					<Icon />
				{/if}
			</span>
		</span>
		<div class={styles.stepBody()}>
			{@render content?.(state)}
		</div>
	{/snippet}
</ReasoningPrimitive.Step>
