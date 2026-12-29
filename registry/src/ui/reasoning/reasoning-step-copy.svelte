<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import type { ComponentProps } from 'svelte';
	import { onDestroy } from 'svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';

	let {
		class: className,
		children,
		onclick,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.StepCopy> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		onclick?.(event);
		if (event.defaultPrevented) return;
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 1500);
	}

	onDestroy(() => clearTimeout(timer));
</script>

<ReasoningPrimitive.StepCopy
	bind:element
	aria-label="Copy"
	class={styles.copy({ class: className })}
	onclick={handleClick}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else if copied}
		<Check aria-hidden="true" />
	{:else}
		<Copy aria-hidden="true" />
	{/if}
</ReasoningPrimitive.StepCopy>
<!-- The icon's change has no words: a status tells a screen reader. -->
<span class="sr-only" role="status">{copied ? 'Copied' : ''}</span>
