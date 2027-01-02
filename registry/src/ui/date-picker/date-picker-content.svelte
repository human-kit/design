<!--
	Where the month of a date picker shows: the popover under the field, or a panel, a sheet or a
	dialog in the middle of the screen. A day taken closes it.
-->
<script lang="ts">
	import {
		DatePicker as DatePickerPrimitive,
		useDatePickerContext
	} from '@human-kit/ui/datepicker';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { buttonVariants } from '@registry/ui/button';
	import * as Calendar from '@registry/ui/calendar';
	import { calendarVariants } from '@registry/ui/calendar';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import {
		closeFromOutside,
		fieldName,
		labelledByOf,
		panelCalendar
	} from '@registry/ui/picker-panel';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';

	type Props = {
		presentation?: PickerPresentation;
		sheetTitle?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		closeOnSelect?: boolean;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		/** What the popover hangs from, and its class. */
		anchor?: HTMLElement | null;
		popoverClass: string;
		previousLabel?: string;
		nextLabel?: string;
	};

	let {
		presentation = 'auto',
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		closeOnSelect = true,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		anchor,
		popoverClass,
		previousLabel,
		nextLabel
	}: Props = $props();

	const ctx = useDatePickerContext();
	const labels = useLabels();
	const month = calendarVariants({ variant: 'ghost' });
	const navButton = buttonVariants({
		variant: 'ghost',
		size: 'icon-sm',
		class: 'rtl:-scale-x-100'
	});

	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	// `auto` keeps the popover on a phone too, beside the field it fills.
	const asked = $derived(presentation === 'auto' ? 'popover' : presentation);
	const mode = $derived(latch(ctx.open, asked));
	$effect(() => {
		PickerPanel.preload(asked);
	});

	// The panel's name, read as it opens and kept while it closes.
	let titled = '';
	const title = $derived.by(() => {
		if (!ctx.open) return titled;
		return (titled =
			sheetTitle || fieldName(ariaLabel, labelledBy ?? labelledByOf(anchor)) || labels.chooseDate);
	});

	const activeDay = (panel: HTMLElement) =>
		panel.querySelector<HTMLElement>('[role="button"][tabindex="0"][data-date]');
</script>

{#snippet calendar(inPanel: boolean)}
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
		<DatePickerPrimitive.Grid
			class={cn(month.grid(), inPanel ? panelCalendar.grid : panelCalendar.popover)}
		>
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
{/snippet}

{#if mode === 'popover'}
	<DatePickerPrimitive.Popover anchorRef={anchor} offset={4} class={popoverClass}>
		{@render calendar(false)}
	</DatePickerPrimitive.Popover>
{:else}
	<PickerPanel.Root
		form={mode}
		open={ctx.open}
		triggerRef={ctx.triggerRef}
		onClose={() => closeFromOutside(ctx.onOpenChange)}
		{title}
		done={mode === 'sheet' || !closeOnSelect ? (doneLabel ?? labels.done) : undefined}
		focus={activeDay}
		class={dialogClass}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-date-sheet': '' }}
	>
		<div class={panelCalendar.frame}>
			{@render calendar(true)}
		</div>
	</PickerPanel.Root>
{/if}
