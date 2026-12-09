<script lang="ts">
	import { pinInputVariants, type PinInputVariant, type PinInputSize } from './pin-input-variants';
	import { PinInput as PinInputPrimitive } from '@human-kit/ui/pin-input';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof PinInputPrimitive.Root>, 'children'> & {
		variant?: PinInputVariant;
		size?: PinInputSize;
		/** A dash after this many cells, to read the code in two runs: 3 for "482 – 913". */
		split?: number;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	};

	let {
		value = $bindable(),
		element = $bindable(null),
		length = 6,
		variant = 'default',
		size = 'default',
		split,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(pinInputVariants({ variant, size }));
</script>

<!--
	Name it with a `Field` (its label names the group) or with `aria-label`; with `otp` and no name
	it is called "Verification code". Each cell is named "Digit 2 of 6" by the primitive.
-->
<PinInputPrimitive.Root
	bind:value
	bind:element
	{length}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#each { length }, index (index)}
		{#if split && index === split}
			<span class={styles.separator()} aria-hidden="true"></span>
		{/if}
		<PinInputPrimitive.Cell {index} class={styles.cell()} />
	{/each}
</PinInputPrimitive.Root>
