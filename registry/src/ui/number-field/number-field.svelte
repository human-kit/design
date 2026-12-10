<script lang="ts">
	import {
		numberFieldVariants,
		type NumberFieldVariant,
		type NumberFieldSize
	} from './number-field-variants';
	import { NumberField as NumberFieldPrimitive } from '@human-kit/ui/numberfield';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import type { ComponentProps } from 'svelte';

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
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(numberFieldVariants({ variant, size }));
</script>

<NumberFieldPrimitive.Root bind:value {...restProps}>
	<NumberFieldPrimitive.Group class={styles.group({ class: className })}>
		{#if steppers}
			<NumberFieldPrimitive.Decrement class={styles.stepper()}
				><Minus /></NumberFieldPrimitive.Decrement
			>
			<NumberFieldPrimitive.Increment class={styles.stepper()}
				><Plus /></NumberFieldPrimitive.Increment
			>
		{/if}
		<NumberFieldPrimitive.Input
			{id}
			{placeholder}
			aria-label={ariaLabel}
			aria-labelledby={labelledBy}
			aria-describedby={describedBy}
			class={styles.input()}
		/>
	</NumberFieldPrimitive.Group>
</NumberFieldPrimitive.Root>
