<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import StepCopy from './reasoning-step-copy.svelte';
	import StepTrigger from './reasoning-step-trigger.svelte';
	import { getReasoningLook, reasoningVariants, setReasoningBlockLook } from './reasoning-variants';

	type Props = ComponentProps<typeof ReasoningPrimitive.StepInput> & {
		block: 'input' | 'output';
		/** The header's words. */
		label?: string;
	};

	let {
		block,
		label,
		value = '',
		onCopy,
		open = $bindable(),
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	setReasoningBlockLook({
		get label() {
			return label ?? (block === 'input' ? 'Input' : 'Output');
		}
	});

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
	const Part = $derived(
		block === 'input' ? ReasoningPrimitive.StepInput : ReasoningPrimitive.StepOutput
	);

	/** Without a callback of its own, the copy goes to the clipboard. */
	function copy(text: string) {
		if (onCopy) onCopy(text);
		else void navigator.clipboard?.writeText(text);
	}
</script>

<!-- The kit's code frame: closed, only its header; open, the code under it. -->
<Part
	bind:open
	bind:element
	{value}
	onCopy={copy}
	class={styles.io({ class: className })}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<div class={styles.ioHeader()}>
			<StepTrigger />
			<StepCopy />
		</div>
		<ReasoningPrimitive.StepContent forceMount class={styles.stepContent()}>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<pre class={styles.code()} dir="ltr" tabindex="0">{value}</pre>
		</ReasoningPrimitive.StepContent>
	{/if}
</Part>
