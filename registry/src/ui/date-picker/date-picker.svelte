<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';
	import { field, fieldSize } from '@registry/lib/field-recipe';

	/**
	 * The input's box holding a date typed part by part, with a button at its end that opens the
	 * month. The part being typed takes the primary fill, as selected text does, so the eye finds
	 * it in the row of numbers. The month is the calendar's, alone in a popover.
	 */
	export const datePickerVariants = tv({
		slots: {
			root: [
				'flex w-full min-w-0 items-center gap-1 pe-0.5 text-ink',
				field.box.segments,
				// A draft that spells no date, or a `Field` with an error, which the parts group shows in `data-invalid`.
				'data-invalid:shadow-invalid data-invalid:data-focus-within:shadow-invalid-focus',
				'has-[[role=group][data-invalid]]:shadow-invalid has-[[role=group][data-invalid]]:data-focus-within:shadow-invalid-focus',
				'data-disabled:cursor-not-allowed data-disabled:opacity-45',
				'data-readonly:bg-ink/3'
			],
			input: 'flex h-full min-w-0 flex-1 items-center tabular-nums outline-hidden',
			segment: [
				'rounded-[3px] px-0.5 outline-hidden',
				'data-placeholder:text-ink-subtle data-[type=literal]:px-0 data-[type=literal]:text-ink-subtle',
				'data-focused:bg-primary data-focused:text-on-primary data-placeholder:data-focused:text-on-primary'
			],
			trigger: [
				'grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
				'transition-ink data-hovered:bg-hover data-hovered:text-ink data-pressed:text-ink',
				'data-focus-visible:shadow-focus disabled:cursor-not-allowed',
				'[&_svg]:pointer-events-none'
			],
			// The panel grows from the corner that faces the box.
			popover: [
				'z-50 overflow-hidden rounded-xl bg-overlay text-body p-1.5 text-ink shadow-lg outline-hidden',
				'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
				'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
				'data-[placement=bottom-start]:origin-top-left data-[placement=bottom-end]:origin-top-right',
				'data-[placement=top-start]:origin-bottom-left data-[placement=top-end]:origin-bottom-right',
				'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom'
			]
		},
		variants: {
			variant: {
				default: { root: field.looks.segments.default },
				filled: { root: field.looks.segments.filled },
				ghost: { root: field.looks.segments.ghost },
				underline: {
					root: [
						field.looks.segments.underline,
						[
							'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:data-focus-within:shadow-invalid-focus-line',
							'has-[[role=group][data-invalid]]:border-danger-solid has-[[role=group][data-invalid]]:shadow-none',
							'has-[[role=group][data-invalid]]:data-focus-within:shadow-invalid-focus-line'
						]
					]
				}
			},
			size: {
				sm: { root: [fieldSize.box.sm, fieldSize.segmentStart.sm], trigger: fieldSize.addon.sm },
				default: {
					root: [fieldSize.box.default, fieldSize.segmentStart.default],
					trigger: fieldSize.addon.default
				},
				lg: { root: [fieldSize.box.lg, fieldSize.segmentStart.lg], trigger: fieldSize.addon.lg }
			}
		},
		// The date of a line starts where the line does.
		compoundVariants: [{ variant: 'underline', class: { root: 'ps-0' } }],
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type DatePickerVariant = NonNullable<VariantProps<typeof datePickerVariants>['variant']>;
	export type DatePickerSize = NonNullable<VariantProps<typeof datePickerVariants>['size']>;
</script>

<script lang="ts">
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
		aria-label={triggerLabel ?? labels.chooseDate}
		class={styles.trigger()}
	>
		<CalendarIcon aria-hidden="true" />
	</DatePickerPrimitive.Trigger>
	<!-- The panel hangs from the button, which sits 2px inside the box: its end lines up with the
		box end, and 6px below the button is 4px below the box. -->
	<DatePickerPrimitive.Popover placement="bottom-end" offset={6} class={styles.popover()}>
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
