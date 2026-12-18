<script lang="ts">
	import {
		numberFieldVariants,
		type NumberFieldVariant,
		type NumberFieldSize,
		type NumberFieldLayout
	} from './number-field-variants';
	import { NumberField as NumberFieldPrimitive } from '@human-kit/ui/numberfield';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import type { Component, ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NumberFieldPrimitive.Root>, 'children'> & {
		variant?: NumberFieldVariant;
		size?: NumberFieldSize;
		/** Goes on the input, so a `<label for>` (or a `Field`) names it. */
		id?: string;
		placeholder?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** The minus and the plus. Leave them out where the number is mostly typed. */
		steppers?: boolean;
		/**
		 * Where the minus and the plus go: both at the start with the number at the end (`start`), or
		 * the minus at the start, the number centred and the plus at the end (`split`).
		 */
		layout?: NumberFieldLayout;
	};

	let {
		value = $bindable(),
		variant = 'default',
		size = 'default',
		id,
		placeholder,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		steppers = true,
		layout = 'start',
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(numberFieldVariants({ variant, size, layout }));
</script>

{#snippet icon(Icon: Component)}
	{#if layout === 'split'}
		<span class={styles.fill()}><Icon /></span>
	{:else}
		<Icon />
	{/if}
{/snippet}

<NumberFieldPrimitive.Root bind:value {...restProps}>
	<NumberFieldPrimitive.Group class={styles.group({ class: className })} data-layout={layout}>
		{#if steppers}
			<NumberFieldPrimitive.Decrement class={styles.stepper()}
				>{@render icon(Minus)}</NumberFieldPrimitive.Decrement
			>
			{#if layout === 'start'}
				<NumberFieldPrimitive.Increment class={styles.stepper()}
					>{@render icon(Plus)}</NumberFieldPrimitive.Increment
				>
			{/if}
		{/if}
		<NumberFieldPrimitive.Input
			{id}
			{placeholder}
			aria-label={ariaLabel}
			aria-labelledby={labelledBy}
			aria-describedby={describedBy}
			class={styles.input()}
		/>
		{#if steppers && layout === 'split'}
			<NumberFieldPrimitive.Increment class={styles.stepper()}
				>{@render icon(Plus)}</NumberFieldPrimitive.Increment
			>
		{/if}
	</NumberFieldPrimitive.Group>
</NumberFieldPrimitive.Root>
