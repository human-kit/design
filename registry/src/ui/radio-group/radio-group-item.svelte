<script lang="ts">
	import { radioVariants } from './radio-group-item-variants';
	import {
		RadioGroup as RadioGroupPrimitive,
		getRadioGroupContext
	} from '@human-kit/ui/radio-group';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { fieldLabelVariants, fieldMessageVariants } from '@registry/ui/field/recipes';

	type Props = Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, 'children'> & {
		/** The words beside the circle. Without them, name the option with `aria-label`. */
		label?: string;
		/** A line under the label. */
		description?: string;
	};

	let {
		value,
		label,
		description,
		id,
		disabled = false,
		element = $bindable(null),
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		class: className,
		...restProps
	}: Props = $props();

	const group = getRadioGroupContext();
	const uid = $props.id();
	// The primitive puts this id on its hidden input, so `<label for>` reaches the radio.
	const controlId = $derived(id ?? `radio-${uid}`);
	const labelId = $derived(`${controlId}-label`);
	const descriptionId = $derived(`${controlId}-description`);
	const isDisabled = $derived(disabled || Boolean(group?.isRadioDisabled(value)));

	const styles = radioVariants();
</script>

{#snippet radio(radioClass?: string)}
	<RadioGroupPrimitive.Item
		bind:element
		{value}
		{disabled}
		id={controlId}
		aria-labelledby={cn(label && labelId, labelledBy) || undefined}
		aria-describedby={cn(description && descriptionId, describedBy) || undefined}
		class={styles.radio({ class: radioClass })}
		{...restProps}
	>
		<RadioGroupPrimitive.Indicator class={styles.dot()} />
	</RadioGroupPrimitive.Item>
{/snippet}

{#if label}
	<!-- The circle sits on the first line of the label, so a label that wraps keeps it at the top. -->
	<div data-choice-row class={cn('flex w-fit', density.choice.row, className)}>
		<span class={density.choice.slot}>{@render radio()}</span>
		<div class="flex min-w-0 flex-col gap-0.5">
			<label
				id={labelId}
				for={controlId}
				class={fieldLabelVariants({
					choice: true,
					disabled: isDisabled,
					class: cn(density.choice.label, isDisabled ? 'cursor-not-allowed' : 'cursor-pointer')
				})}>{label}</label
			>
			{#if description}
				<p id={descriptionId} class={fieldMessageVariants({ class: isDisabled && 'opacity-45' })}>
					{description}
				</p>
			{/if}
		</div>
	</div>
{:else}
	{@render radio(className)}
{/if}
