<script lang="ts">
	import {
		timePickerVariants,
		type TimePickerVariant,
		type TimePickerSize
	} from './time-picker-variants';
	import { useLabels } from '@registry/lib/labels';
	import { TimePicker as TimePickerPrimitive } from '@human-kit/ui/timepicker';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof TimePickerPrimitive.Root> & {
		variant?: TimePickerVariant;
		size?: TimePickerSize;
		/** Marks the field as refusing its value, for a `Field` with an error. */
		invalid?: boolean;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** The id and the name of the hidden input that carries the value in a form. */
		id?: string;
		name?: string;
		/** The names of the button and of the panel, read aloud. */
		triggerLabel?: string;
		panelLabel?: string;
	};

	let {
		value = $bindable(),
		open = $bindable(),
		variant = 'default',
		size = 'default',
		invalid = false,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		id,
		name,
		triggerLabel,
		panelLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(timePickerVariants({ variant, size }));

	// The panel hangs from the whole box: the input the primitive anchors it to sits inside its inset.
	// The box is the trigger's parent; the root hands out no element of its own.
	let trigger = $state<HTMLButtonElement | null>(null);
</script>

<!--
	Name it with `aria-label`, or with a `Field`: the field's label names the parts through
	`aria-labelledby`.
-->
<TimePickerPrimitive.Root
	bind:value
	bind:open
	class={styles.root({ class: className })}
	{...restProps}
>
	<TimePickerPrimitive.Input
		{id}
		{name}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		class={styles.input()}
	>
		{#snippet children(segment)}
			<TimePickerPrimitive.Segment {segment} class={styles.segment()} />
		{/snippet}
	</TimePickerPrimitive.Input>
	<TimePickerPrimitive.Trigger
		bind:element={trigger}
		aria-label={triggerLabel ?? labels.chooseTime}
		class={styles.trigger()}
	>
		<ClockIcon aria-hidden="true" />
	</TimePickerPrimitive.Trigger>
	<!-- Its start lines up with the box's start, 4px below it, as a select's panel does. -->
	<TimePickerPrimitive.Popover
		anchorRef={trigger?.parentElement}
		offset={4}
		aria-label={panelLabel ?? labels.time}
		class={styles.popover()}
	>
		<div class={styles.wheels()}>
			<div class={styles.band()} aria-hidden="true"></div>
			<TimePickerPrimitive.Clock class={styles.clock()}>
				{#snippet column(col)}
					{#if col.type === 'minute' || col.type === 'second'}
						<span class={styles.separator()} aria-hidden="true">:</span>
					{/if}
					<TimePickerPrimitive.WheelColumn type={col.type} class={styles.column()}>
						{#snippet children(option, selected)}
							<TimePickerPrimitive.WheelItem
								type={col.type}
								{option}
								{selected}
								class={styles.item()}
							/>
						{/snippet}
					</TimePickerPrimitive.WheelColumn>
				{/snippet}
			</TimePickerPrimitive.Clock>
		</div>
	</TimePickerPrimitive.Popover>
</TimePickerPrimitive.Root>
