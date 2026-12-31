<script lang="ts">
	import {
		datePickerVariants,
		type DatePickerVariant,
		type DatePickerSize
	} from './date-picker-variants';
	import { useLabels } from '@registry/lib/labels';
	import { DatePicker as DatePickerPrimitive } from '@human-kit/ui/datepicker';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { ComponentProps } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import * as Calendar from '@registry/ui/calendar';
	import { calendarVariants } from '@registry/ui/calendar';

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
		previousLabel,
		nextLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(datePickerVariants({ variant, size }));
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
	<!-- Its start lines up with the box's start, 4px below it, as a select's panel does. -->
	<DatePickerPrimitive.Popover
		anchorRef={trigger?.parentElement}
		offset={4}
		class={styles.popover()}
	>
		<DatePickerPrimitive.Calendar monthHeadingStyle="month-year" class={month.root()}>
			<div class={month.header()}>
				<DatePickerPrimitive.Heading class={month.heading()} />
				<div class={month.nav()}>
					<DatePickerPrimitive.TriggerPrevious
						aria-label={previousLabel ?? labels.previousMonth}
						class={navButton}
					>
						<ChevronLeft aria-hidden="true" />
					</DatePickerPrimitive.TriggerPrevious>
					<DatePickerPrimitive.TriggerNext
						aria-label={nextLabel ?? labels.nextMonth}
						class={navButton}
					>
						<ChevronRight aria-hidden="true" />
					</DatePickerPrimitive.TriggerNext>
				</div>
			</div>
			<DatePickerPrimitive.Grid class={month.grid()}>
				<DatePickerPrimitive.GridHeader>
					{#snippet children(day, longDay)}
						<DatePickerPrimitive.HeaderCell class={month.headerCell()} aria-label={longDay}>
							{day}
						</DatePickerPrimitive.HeaderCell>
					{/snippet}
				</DatePickerPrimitive.GridHeader>
				<DatePickerPrimitive.GridBody>
					{#snippet children(date)}
						<DatePickerPrimitive.BodyCell {date} class={month.cell()} />
					{/snippet}
				</DatePickerPrimitive.GridBody>
			</DatePickerPrimitive.Grid>
			<Calendar.Motion />
		</DatePickerPrimitive.Calendar>
	</DatePickerPrimitive.Popover>
</DatePickerPrimitive.Root>
