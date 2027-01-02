<script lang="ts">
	import {
		timePickerVariants,
		type TimePickerVariant,
		type TimePickerSize
	} from './time-picker-variants';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { useLabels } from '@registry/lib/labels';
	import { TimePicker as TimePickerPrimitive } from '@human-kit/ui/timepicker';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import type { ComponentProps } from 'svelte';
	import type { PickerPresentation } from '@registry/lib/presentation';
	import TimePickerContent from './time-picker-content.svelte';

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
		/**
		 * Where the wheels show. `auto`, the default, is the popover on every screen. `sheet` opens
		 * them from the bottom of the screen and `dialog` in the middle of it, each with `Done`.
		 */
		presentation?: PickerPresentation;
		/** The name of the sheet and of the dialog. The default is the field's. */
		sheetTitle?: string;
		/** The CSS class names of the sheet and of the dialog. */
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** The words of the button that closes the sheet and the dialog. */
		doneLabel?: string;
	};

	let {
		value = $bindable(),
		open = $bindable(),
		variant = 'filled',
		size = 'default',
		invalid = false,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		id,
		name,
		triggerLabel,
		panelLabel,
		presentation,
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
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
	<!-- A popover starts where the box does, 4px below it, as a select's panel does. -->
	<TimePickerContent
		{presentation}
		{sheetTitle}
		{sheetClass}
		{dialogClass}
		{backdrop}
		{doneLabel}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		anchor={trigger?.parentElement}
		{styles}
		{panelLabel}
	/>
</TimePickerPrimitive.Root>
