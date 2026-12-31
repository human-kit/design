<script lang="ts">
	import {
		dateRangePickerVariants,
		type DateRangePickerVariant,
		type DateRangePickerSize
	} from './date-range-picker-variants';
	import { useLabels } from '@registry/lib/labels';
	import { DateRangePicker as DateRangePickerPrimitive } from '@human-kit/ui/daterangepicker';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { ComponentProps } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import * as Calendar from '@registry/ui/calendar';
	import { calendarVariants } from '@registry/ui/calendar';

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
	};

	let {
		value = $bindable(),
		open = $bindable(),
		variant = 'default',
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
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(dateRangePickerVariants({ variant, size }));
	// Read as the panel opens: it is drawn only in the browser. The query of `touch:max-sm`.
	function panelMonths() {
		if (visibleMonths !== undefined) return visibleMonths;
		return window.matchMedia('(pointer: coarse) and (width < 40rem)').matches ? 1 : 2;
	}
	const month = calendarVariants({ variant: 'ghost' });
	const navButton = buttonVariants({
		variant: 'ghost',
		size: 'icon-sm',
		class: 'rtl:-scale-x-100'
	});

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
	<!-- Its start lines up with the box's start, 4px below it, as a select's panel does. -->
	<DateRangePickerPrimitive.Popover
		anchorRef={trigger?.parentElement}
		offset={4}
		class={styles.popover()}
	>
		<DateRangePickerPrimitive.Calendar
			visibleMonths={panelMonths()}
			monthHeadingStyle="month-year"
			class={month.root()}
		>
			<div class={month.header()}>
				<DateRangePickerPrimitive.Heading class={month.heading()} />
				<div class={month.nav()}>
					<DateRangePickerPrimitive.TriggerPrevious
						aria-label={previousLabel ?? labels.previousMonth}
						class={navButton}
					>
						<ChevronLeft aria-hidden="true" />
					</DateRangePickerPrimitive.TriggerPrevious>
					<DateRangePickerPrimitive.TriggerNext
						aria-label={nextLabel ?? labels.nextMonth}
						class={navButton}
					>
						<ChevronRight aria-hidden="true" />
					</DateRangePickerPrimitive.TriggerNext>
				</div>
			</div>
			<DateRangePickerPrimitive.Grid class={month.grid()}>
				<DateRangePickerPrimitive.GridHeader>
					{#snippet children(day, longDay)}
						<DateRangePickerPrimitive.HeaderCell class={month.headerCell()} aria-label={longDay}>
							{day}
						</DateRangePickerPrimitive.HeaderCell>
					{/snippet}
				</DateRangePickerPrimitive.GridHeader>
				<DateRangePickerPrimitive.GridBody>
					{#snippet children(date)}
						<DateRangePickerPrimitive.BodyCell {date} class={month.cell()} />
					{/snippet}
				</DateRangePickerPrimitive.GridBody>
			</DateRangePickerPrimitive.Grid>
			<Calendar.Motion />
		</DateRangePickerPrimitive.Calendar>
	</DateRangePickerPrimitive.Popover>
</DateRangePickerPrimitive.Root>
