<script lang="ts">
	import { switchVariants, type SwitchSize } from './switch-variants';
	import { Switch as SwitchPrimitive } from '@human-kit/ui/switch';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { draggableSwitch } from '@registry/lib/thumb-drag';
	import { fieldLabelVariants, fieldMessageVariants } from '@registry/ui/field/recipes';

	type Props = Omit<ComponentProps<typeof SwitchPrimitive.Root>, 'children'> & {
		size?: SwitchSize;
		/** The words beside the switch. Without them, name it with `aria-label`. */
		label?: string;
		/** A line under the label. */
		description?: string;
		/** The value is wrong: the rail gets a red ring. */
		invalid?: boolean;
	};

	let {
		checked = $bindable(),
		element = $bindable(null),
		size = 'default',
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
	// The primitive puts this id on its hidden input, so `<label for>` reaches the switch.
	const controlId = $derived(id ?? `switch-${uid}`);
	const labelId = $derived(`${controlId}-label`);
	const descriptionId = $derived(`${controlId}-description`);

	const styles = $derived(switchVariants({ size }));

	$effect(() => (element ? draggableSwitch(element) : undefined));
</script>

{#snippet control(controlClass?: string)}
	<SwitchPrimitive.Root
		bind:checked
		bind:element
		id={controlId}
		{disabled}
		aria-labelledby={cn(label && labelId, labelledBy) || undefined}
		aria-describedby={cn(description && descriptionId, describedBy) || undefined}
		aria-invalid={invalid || undefined}
		data-invalid={invalid || undefined}
		class={styles.root({ class: controlClass })}
		{...restProps}
	>
		<SwitchPrimitive.Thumb class={styles.thumb()} />
	</SwitchPrimitive.Root>
{/snippet}

{#if label}
	<!-- The switch sits on the first line of the label, so a label that wraps keeps it at the top. -->
	<div data-choice-row class={cn('flex w-fit', density.choice.row, className)}>
		<span class={density.choice.slot}>{@render control()}</span>
		<div class="flex min-w-0 flex-col gap-0.5">
			<label
				id={labelId}
				for={controlId}
				class={fieldLabelVariants({
					choice: true,
					invalid,
					disabled,
					class: cn(density.choice.label, disabled ? 'cursor-not-allowed' : 'cursor-pointer')
				})}>{label}</label
			>
			{#if description}
				<p id={descriptionId} class={fieldMessageVariants({ class: disabled && 'opacity-45' })}>
					{description}
				</p>
			{/if}
		</div>
	</div>
{:else}
	{@render control(className)}
{/if}
