<script lang="ts">
	import { checkboxVariants } from './checkbox-variants';
	import { Checkbox as CheckboxPrimitive } from '@human-kit/ui/checkbox';
	import { getCheckboxGroupContext } from '@human-kit/ui/checkbox-group';
	import Check from '@lucide/svelte/icons/check';
	import Minus from '@lucide/svelte/icons/minus';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { fieldLabelVariants, fieldMessageVariants } from '@registry/ui/field/recipes';

	type Props = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, 'children'> & {
		/** The words beside the box. Without them, name the box with `aria-label`. */
		label?: string;
		/** A line under the label. */
		description?: string;
		/** The value is wrong: the box turns red. */
		invalid?: boolean;
	};

	let {
		checked = $bindable(),
		indeterminate = $bindable(),
		element = $bindable(null),
		label,
		description,
		invalid = false,
		id,
		disabled = false,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		class: className,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	// The primitive puts this id on its hidden input, so `<label for>` reaches the box.
	const controlId = $derived(id ?? `checkbox-${uid}`);
	const labelId = $derived(`${controlId}-label`);
	const descriptionId = $derived(`${controlId}-description`);

	// In a group, the group's disabled reaches the box; the label follows it.
	const group = getCheckboxGroupContext();
	const isDisabled = $derived(disabled || Boolean(group?.isDisabled));

	const styles = checkboxVariants();
</script>

{#snippet box(boxClass?: string)}
	<!--
		In a group the group holds the ticks and reports them through its own value, so the box's
		own state is not taken back: a write there would make the server draw the group twice.
	-->
	<CheckboxPrimitive.Root
		bind:checked={() => checked, (next) => !group && (checked = next)}
		bind:indeterminate={() => indeterminate, (next) => !group && (indeterminate = next)}
		bind:element
		id={controlId}
		{disabled}
		aria-labelledby={cn(label && labelId, labelledBy) || undefined}
		aria-describedby={cn(description && descriptionId, describedBy) || undefined}
		aria-invalid={invalid || undefined}
		data-invalid={invalid || undefined}
		class={styles.root({ class: boxClass })}
		{...restProps}
	>
		<CheckboxPrimitive.Indicator>
			<Check class={styles.check()} />
			<Minus class={styles.dash()} />
		</CheckboxPrimitive.Indicator>
	</CheckboxPrimitive.Root>
{/snippet}

{#if label}
	<!-- The box sits on the first line of the label, so a label that wraps keeps it at the top. -->
	<div data-choice-row class={cn('flex w-fit', density.choice.row, className)}>
		<span class={density.choice.slot}>{@render box()}</span>
		<div class="flex min-w-0 flex-col gap-0.5">
			<label
				id={labelId}
				for={controlId}
				class={fieldLabelVariants({
					choice: true,
					invalid,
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
	{@render box(className)}
{/if}
