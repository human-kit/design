<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import {
		reasoningVariants,
		setReasoningLook,
		type ReasoningSize,
		type ReasoningVariant
	} from './reasoning-variants';

	type Props = ComponentProps<typeof ReasoningPrimitive.Root> & {
		/** `ghost` in the flow of a message, `outline` on a card, `filled` on a soft grey panel. */
		variant?: ReasoningVariant;
		/** The type of the line and, a step smaller, of what it opens on. */
		size?: ReasoningSize;
	};

	let {
		variant = 'ghost',
		size = 'default',
		open = $bindable(),
		element = $bindable(null),
		class: className,
		...restProps
	}: Props = $props();

	setReasoningLook(() => ({ variant, size }));
	const styles = $derived(reasoningVariants({ variant, size }));
</script>

<ReasoningPrimitive.Root
	bind:open
	bind:element
	class={styles.root({ class: className })}
	data-variant={variant}
	data-size={size}
	{...restProps}
/>
