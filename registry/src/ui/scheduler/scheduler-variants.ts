import { timeline } from '@registry/lib/timeline-recipe';
import { tv, type VariantProps } from '@registry/lib/utils';

const { caption, small, radius } = timeline;

/**
 * An event calendar: day, week, month and agenda. Hairlines on the surface, events in the
 * quiet tint of a tone with its stripe at the start, neutral hover, and today said with the
 * calendar's dot.
 */
export const schedulerVariants = tv({
	slots: {
		root: [
			'group/scheduler relative flex min-w-0 flex-col text-body text-ink data-dragging:cursor-grabbing data-dragging:select-none',
			// The geometry, grown for a finger so an event stays easy to hit.
			// On a phone the days fit the width, so a swipe turns them. With a column per resource
			// there is no fitting them: the grid scrolls sideways (the root says when).
			'max-sm:[--scheduler-axis-width:3rem]! max-sm:[--scheduler-slot-height:2rem]',
			'[--scheduler-axis-width:3.5rem] [--scheduler-day-label-height:2rem] [--scheduler-event-height:1.5rem] [--scheduler-slot-height:1.5rem]',
			'touch:[--scheduler-axis-width:4rem] touch:[--scheduler-day-label-height:2.25rem] touch:[--scheduler-event-height:2rem] touch:[--scheduler-resize-size:0.625rem] touch:[--scheduler-slot-height:2rem]'
		],
		toolbar: timeline.toolbar,
		heading: [
			timeline.heading,
			'text-[length:var(--text-heading,0.9375rem)] font-semibold tracking-tight'
		],
		timeGrid:
			'scroll-thin h-128 min-h-0 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset',
		// Under a finger a month is read whole: thin bars, and a day is the target.
		monthGrid: [
			'min-w-0',
			// No room for names: a day holds dots, and the day picked is listed under the month.
			'max-sm:[--scheduler-event-height:0px]! max-sm:[--scheduler-event-gap:0px] max-sm:[--scheduler-day-label-height:2.75rem]!',
			'max-sm:[&_[data-scheduler-event]]:hidden max-sm:[&_[data-scheduler-more]]:hidden'
		],
		agenda:
			'scroll-thin min-h-0 overflow-y-auto rounded-[inherit] outline-hidden [&:not(:has(>*))]:p-8 [&:not(:has(>*))]:text-center [&:not(:has(>*))]:text-ink-muted'
	},
	variants: {
		variant: {
			// The views alone, for a page or a panel that already has a box.
			ghost: {},
			outline: {
				root: timeline.card
			}
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type SchedulerVariant = NonNullable<VariantProps<typeof schedulerVariants>['variant']>;

/** The kit's class for each element that the scheduler makes. */
export const schedulerClasses = {
	// The header covers the hours that scroll under it, so it takes an opaque ground. With a
	// column per resource the grid scrolls sideways: its empty corner stays over the headers.
	header:
		"border-b border-line bg-surface before:sticky before:start-0 before:z-1 before:col-start-1 before:row-start-1 before:row-end-3 before:bg-surface before:content-['']",
	// Its button (scheduler-column-header) draws the day, today in a filled circle.
	columnHeader: `flex h-9 items-center justify-center ${small} text-ink-muted max-sm:h-12 max-sm:pb-1`,
	resourceHeader: `flex h-8 items-center justify-center truncate border-s border-line px-2 ${small} font-medium`,
	allDayRow: 'gap-y-[var(--scheduler-event-gap,1px)] border-t border-line',
	allDayCell: 'border-s border-line/60 data-weekend:bg-ink/2 not-in-data-readonly:hover:bg-hover',
	allDayLabel: `sticky! start-0 z-2 flex items-center justify-end bg-surface pe-2 text-end ${caption} text-ink-subtle`,
	axis: 'bg-surface',
	// Level with its line, as on a phone's calendar.
	timeLabel: `pe-2 text-end ${caption} -translate-y-1/2 whitespace-nowrap text-ink-subtle tabular-nums first:translate-y-0 max-sm:pe-1.5 max-sm:text-[0.625rem]`,
	slot: 'border-t border-transparent data-hour:border-line/70',
	column: 'border-s border-line/60 data-weekend:bg-ink/2',
	range:
		'bg-ink/4 data-blocked:bg-transparent data-blocked:bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--line)_5px_6px)]',
	clockChange: 'bg-ink/8',
	// Over every event of its day, whatever they stack to.
	now: `${timeline.now} z-30! h-px before:absolute before:-start-1 before:top-[calc(50%-0.25rem)] before:size-2 before:rounded-full before:bg-primary before:content-['']`,
	nowLabel: `${timeline.nowLabel} mx-0.5 -translate-y-1/2 px-0 max-sm:text-[0.625rem]`,
	hover: `${radius} bg-hover`,
	selection: `${radius} cursor-default overflow-hidden bg-ink/10 px-1.5 text-start ${caption} text-ink outline-hidden data-focused:shadow-focus data-invalid:bg-danger-soft data-invalid:text-danger-ink`,
	weekdays: 'border-b border-line',
	weekday: `py-1.5 text-center ${caption} font-medium text-ink-subtle first-letter:uppercase`,
	week: 'border-b border-line/70 last:border-b-0',
	// The line between days is painted, not a border: a bar's width counts in whole cells.
	day: "group/day outline-hidden before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:w-px before:bg-line/60 before:content-[''] first:before:hidden max-sm:before:hidden hover:bg-hover focus-visible:shadow-focus-inset data-focus-visible:shadow-focus-inset data-outside-month:text-ink-subtle sm:data-weekend:not-hover:bg-ink/2",
	// Today's number sits in a filled circle.
	dayLabel: `relative mx-1 mt-1 h-6 min-w-6 cursor-pointer rounded-full text-center leading-6 ${small} tabular-nums transition-[background-color,scale] duration-150 active:scale-90 group-data-today/day:bg-primary group-data-today/day:font-semibold group-data-today/day:text-on-primary not-group-data-today/day:hover:bg-hover max-sm:start-1/2 max-sm:mx-0 max-sm:h-7 max-sm:min-w-7 max-sm:-translate-x-1/2 max-sm:leading-7 max-sm:group-data-current/day:not-group-data-today/day:bg-ink/10 max-sm:group-data-current/day:font-semibold`,
	more: `${radius} cursor-pointer truncate px-1.5 text-start max-sm:px-0 max-sm:text-center ${caption} font-medium text-ink-muted outline-hidden hover:bg-hover hover:text-ink data-focus-visible:shadow-focus`,
	agendaDay:
		'flex flex-col gap-0.5 border-b border-line p-[var(--panel-pad,0.25rem)] last:border-b-0',
	agendaHeader: `flex items-center gap-1.5 px-2 py-1 ${caption} font-medium text-ink-muted first-letter:uppercase in-data-today:text-ink in-data-today:after:size-1 in-data-today:after:rounded-full in-data-today:after:bg-primary in-data-today:after:content-['']`,
	// The edge to pull, with a short grip under the pointer, or on the event a finger holds or
	// tapped. There the block is the tone at full strength, so the grip is white.
	resizeHandle:
		"z-1 flex items-center justify-center opacity-0 group-hover/event:opacity-100 group-data-focused/event:opacity-100 group-data-handles-active/event:text-white group-data-handles-active/event:opacity-100 group-data-handles-active/event:after:opacity-80 group-data-dragging/event:invisible after:rounded-full after:bg-current after:opacity-40 after:content-[''] in-data-bar:after:h-3 in-data-bar:after:w-0.5 not-in-data-bar:after:h-0.5 not-in-data-bar:after:w-4"
};
