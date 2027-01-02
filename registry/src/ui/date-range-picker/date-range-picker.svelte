<script lang="ts">
	import {
		dateRangePickerVariants,
		type DateRangePickerVariant,
		type DateRangePickerSize
	} from './date-range-picker-variants';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { useLabels } from '@registry/lib/labels';
	import { DateRangePicker as DateRangePickerPrimitive } from '@human-kit/ui/daterangepicker';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import type { ComponentProps } from 'svelte';
	import type { PickerPresentation } from '@registry/lib/presentation';
	import DateRangePickerContent from './date-range-picker-content.svelte';

	type Props = ComponentProps<typeof DateRangePickerPrimitive.Root> & {
		variant?: DateRangePickerVariant;
		size?: DateRangePickerSize;
		/** Marks both dates as refused, for a `Field` with an error. */
		invalid?: boolean;
		'aria-describedby'?: string;
		/** The names of the two dates, read aloud. */
		startLabel?: string;
		endLabel?: string;
		/** The names of the hidden inputs that carry the two dates in a form. */
		startName?: string;
		endName?: string;
		/**
		 * How many months the panel shows side by side: two, and one on a phone, where two would
		 * stack past the room beside the field.
		 */
		visibleMonths?: number;
		/** The names of the buttons, read aloud. */
		triggerLabel?: string;
		previousLabel?: string;
		nextLabel?: string;
		/**
		 * Where the months show. `auto`, the default, is the popover on every screen. `sheet` opens
		 * them from the bottom of the screen and `dialog` in the middle of it, each with the two
		 * dates at its head.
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
		'aria-describedby': describedBy,
		startLabel,
		endLabel,
		startName,
		endName,
		visibleMonths,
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

	const styles = $derived(dateRangePickerVariants({ variant, size }));

	// A panel and a finger's popover stay open at the last day, and a mouse's popover closes there.
	// `closeOnSelect` says otherwise. A dragged end is no new choice, and closes nothing.
	let adjusting = $state(false);
	const closesAtLast = () =>
		restProps.closeOnSelect ??
		!(
			presentation === 'sheet' ||
			presentation === 'dialog' ||
			(typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)
		);
	const closes = () => !adjusting && closesAtLast();

	// The panel hangs from the whole box: the input the primitive anchors it to sits inside its inset.
	// The box is the trigger's parent; the root hands out no element of its own.
	let trigger = $state<HTMLButtonElement | null>(null);
</script>

<!-- Name the range with `aria-label` on the root; each date has its own name. -->
<DateRangePickerPrimitive.Root
	bind:value
	bind:open
	class={styles.root({ class: className })}
	{...restProps}
	closeOnSelect={closes()}
>
	<DateRangePickerPrimitive.Input
		part="start"
		name={startName}
		aria-label={startLabel ?? labels.startDate}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		class={styles.input({ class: styles.start() })}
	>
		{#snippet children(segment)}
			<DateRangePickerPrimitive.Segment part="start" {segment} class={styles.segment()} />
		{/snippet}
	</DateRangePickerPrimitive.Input>
	<span class={styles.dash()} aria-hidden="true">–</span>
	<DateRangePickerPrimitive.Input
		part="end"
		name={endName}
		aria-label={endLabel ?? labels.endDate}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		class={styles.input()}
	>
		{#snippet children(segment)}
			<DateRangePickerPrimitive.Segment part="end" {segment} class={styles.segment()} />
		{/snippet}
	</DateRangePickerPrimitive.Input>
	<DateRangePickerPrimitive.Trigger
		bind:element={trigger}
		aria-label={triggerLabel ?? labels.chooseDates}
		class={styles.trigger()}
	>
		<CalendarIcon aria-hidden="true" />
	</DateRangePickerPrimitive.Trigger>
	<!-- A popover starts where the box does, 4px below it, as a select's panel does. -->
	<DateRangePickerContent
		{presentation}
		{sheetTitle}
		{sheetClass}
		{dialogClass}
		{backdrop}
		{doneLabel}
		closeOnSelect={closesAtLast()}
		onadjust={(anchor) => (adjusting = anchor !== null)}
		aria-label={restProps['aria-label']}
		anchor={trigger?.parentElement}
		popoverClass={styles.popover()}
		{visibleMonths}
		{startLabel}
		{endLabel}
		{previousLabel}
		{nextLabel}
	/>
</DateRangePickerPrimitive.Root>
