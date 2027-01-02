<script lang="ts">
	import {
		datePickerVariants,
		type DatePickerVariant,
		type DatePickerSize
	} from './date-picker-variants';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { useLabels } from '@registry/lib/labels';
	import { DatePicker as DatePickerPrimitive } from '@human-kit/ui/datepicker';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import type { ComponentProps } from 'svelte';
	import type { PickerPresentation } from '@registry/lib/presentation';
	import DatePickerContent from './date-picker-content.svelte';

	type Props = ComponentProps<typeof DatePickerPrimitive.Root> & {
		variant?: DatePickerVariant;
		size?: DatePickerSize;
		/** Marks the field as refusing its value, for a `Field` with an error. */
		invalid?: boolean;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** The id and the name of the hidden input that carries the value in a form. */
		id?: string;
		name?: string;
		/** The names of the buttons, read aloud. */
		triggerLabel?: string;
		previousLabel?: string;
		nextLabel?: string;
		/**
		 * Where the month shows. `auto`, the default, is the popover on every screen. `sheet` opens
		 * it from the bottom of the screen and `dialog` in the middle of it.
		 */
		presentation?: PickerPresentation;
		/** The name of the sheet and of the dialog. The default is the field's. */
		sheetTitle?: string;
		/** The CSS class names of the sheet and of the dialog. */
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** The words of the button that closes the sheet. */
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
		previousLabel,
		nextLabel,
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

	const styles = $derived(datePickerVariants({ variant, size }));

	// The panel hangs from the whole box: the input the primitive anchors it to sits inside its inset.
	// The box is the trigger's parent; the root hands out no element of its own.
	let trigger = $state<HTMLButtonElement | null>(null);
</script>

<!--
	Name it with `aria-label`, or with a `Field`: the field's label names the parts through
	`aria-labelledby`.
-->
<DatePickerPrimitive.Root
	bind:value
	bind:open
	class={styles.root({ class: className })}
	{...restProps}
>
	<DatePickerPrimitive.Input
		{id}
		{name}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		class={styles.input()}
	>
		{#snippet children(segment)}
			<DatePickerPrimitive.Segment {segment} class={styles.segment()} />
		{/snippet}
	</DatePickerPrimitive.Input>
	<DatePickerPrimitive.Trigger
		bind:element={trigger}
		aria-label={triggerLabel ?? labels.chooseDate}
		class={styles.trigger()}
	>
		<CalendarIcon aria-hidden="true" />
	</DatePickerPrimitive.Trigger>
	<!-- A popover starts where the box does, 4px below it, as a select's panel does. -->
	<DatePickerContent
		{presentation}
		{sheetTitle}
		{sheetClass}
		{dialogClass}
		{backdrop}
		{doneLabel}
		closeOnSelect={restProps.closeOnSelect}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		anchor={trigger?.parentElement}
		popoverClass={styles.popover()}
		{previousLabel}
		{nextLabel}
	/>
</DatePickerPrimitive.Root>
