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
		aria-label={triggerLabel ?? labels.chooseTime}
		class={styles.trigger()}
	>
		<ClockIcon aria-hidden="true" />
	</TimePickerPrimitive.Trigger>
	<!-- The panel hangs from the button, which sits 2px inside the box: its end lines up with the
		box end, and 6px below the button is 4px below the box. -->
	<TimePickerPrimitive.Popover
		placement="bottom-end"
		offset={6}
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
