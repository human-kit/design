<!--
	Where the months of a date range picker show: the popover under the field, or a panel, a sheet
	or a dialog in the middle of the screen, with the two dates at its head.

	A panel and a popover under a finger stay open at the last day, so the ends can still be dragged,
	and close by `Done`. A popover under a mouse closes there, as a desktop picker does.
-->
<script lang="ts">
	import {
		DateRangePicker as DateRangePickerPrimitive,
		useDateRangePickerContext
	} from '@human-kit/ui/daterangepicker';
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
	import { sheetActionVariants } from '@registry/lib/sheet-bar';
	import { cn } from '@registry/lib/utils';
	import DateRangeEnds from './date-range-ends.svelte';

	type Props = {
		presentation?: PickerPresentation;
		sheetTitle?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		closeOnSelect?: boolean;
		'aria-label'?: string | null;
		/** What the popover hangs from, and its class. */
		anchor?: HTMLElement | null;
		popoverClass: string;
		visibleMonths?: number;
		startLabel?: string;
		endLabel?: string;
		previousLabel?: string;
		nextLabel?: string;
		/** Told while an end of the range is dragged, which is not a day that closes. */
		onadjust?: (anchor: string | null) => void;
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
		anchor,
		popoverClass,
		visibleMonths,
		startLabel,
		endLabel,
		previousLabel,
		nextLabel,
		onadjust
	}: Props = $props();

	const ctx = useDateRangePickerContext();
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
			sheetTitle || fieldName(ariaLabel, labelledByOf(anchor)) || labels.chooseDates);
	});

	// Read as the panel opens: it is drawn only in the browser. The query of `touch:max-sm`.
	function panelMonths() {
		if (visibleMonths !== undefined) return visibleMonths;
		return window.matchMedia('(pointer: coarse) and (width < 40rem)').matches ? 1 : 2;
	}

	let anchored = $state<string | null>(null);
	function adjust(anchor: string | null) {
		anchored = anchor;
		onadjust?.(anchor);
	}

	// Read as the panel opens: it is drawn only in the browser.
	const finger = () => window.matchMedia('(pointer: coarse)').matches;

	const activeDay = (panel: HTMLElement) =>
		panel.querySelector<HTMLElement>('[role="button"][tabindex="0"][data-date]');
</script>

{#snippet calendar(inPanel: boolean)}
	<DateRangePickerPrimitive.Calendar
		visibleMonths={panelMonths()}
		monthHeadingStyle="month-year"
		class={month.root()}
	>
		{#if inPanel}
			<DateRangeEnds
				startLabel={startLabel ?? labels.startDate}
				endLabel={endLabel ?? labels.endDate}
				locale={ctx.locale}
				anchor={anchored}
			/>
		{/if}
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
		<DateRangePickerPrimitive.Grid
			class={cn(month.grid(), inPanel ? panelCalendar.grid : panelCalendar.popover)}
		>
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
		<Calendar.Motion onadjust={adjust} />
	</DateRangePickerPrimitive.Calendar>
{/snippet}

{#if mode === 'popover'}
	<DateRangePickerPrimitive.Popover anchorRef={anchor} offset={4} class={popoverClass}>
		{@render calendar(false)}
		{#if !closeOnSelect && finger()}
			<div class="flex justify-end">
				<button
					type="button"
					data-picker-done=""
					class={sheetActionVariants({ tone: 'confirm' })}
					onclick={() => ctx.onOpenChange(false, { reason: 'close-press' } as never)}
				>
					{doneLabel ?? labels.done}
				</button>
			</div>
		{/if}
	</DateRangePickerPrimitive.Popover>
{:else}
	<PickerPanel.Root
		form={mode}
		open={ctx.open}
		triggerRef={ctx.triggerRef}
		onClose={() => closeFromOutside(ctx.onOpenChange)}
		{title}
		done={mode === 'sheet' || !closeOnSelect ? (doneLabel ?? labels.done) : undefined}
		focus={activeDay}
		class={cn('max-w-[calc(100vw-3rem)]', dialogClass)}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-date-sheet': '' }}
	>
		<div class={panelCalendar.frame}>
			{@render calendar(true)}
		</div>
	</PickerPanel.Root>
{/if}
