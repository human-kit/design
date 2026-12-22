import { tv, type VariantProps } from '@registry/lib/utils';

const caption = 'text-[length:var(--caption-size,0.6875rem)]/[var(--caption-leading,1rem)]';
const small = 'text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)]';
const radius = 'rounded-[var(--control-radius-sm,0.375rem)]';

/**
 * An event calendar: day, week, month and agenda. Hairlines on the surface, events in the
 * quiet tint of a tone with its stripe at the start, neutral hover, and today said with the
 * calendar's dot.
 */
export const schedulerVariants = tv({
	slots: {
		root: [
			'group/scheduler flex min-w-0 flex-col text-body text-ink data-dragging:cursor-grabbing data-dragging:select-none',
			// The geometry, grown for a finger so an event stays easy to hit.
			// On a phone the week scrolls sideways, with room for events side by side.
			'max-sm:[--scheduler-column-width:9rem]',
			'[--scheduler-axis-width:3.5rem] [--scheduler-day-label-height:2rem] [--scheduler-event-height:1.5rem] [--scheduler-slot-height:1.5rem]',
			'touch:[--scheduler-axis-width:4rem] touch:[--scheduler-day-label-height:2.25rem] touch:[--scheduler-event-height:2rem] touch:[--scheduler-resize-size:0.625rem] touch:[--scheduler-slot-height:2rem]'
		],
		// The controls sit in the card's corner, thus theirs goes round inside it.
		toolbar:
			'flex flex-wrap items-center gap-1 border-b border-line p-[calc(var(--panel-pad,0.25rem)+2px)] [--control-radius:calc(var(--panel-radius,0.75rem)-var(--panel-pad,0.25rem)-2px)]',
		heading:
			'me-auto min-w-0 truncate ps-2 text-[length:var(--row-text,0.8125rem)]/[var(--row-leading,1.25rem)] font-medium first-letter:uppercase',
		timeGrid:
			'scroll-thin h-128 min-h-0 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset',
		monthGrid: 'min-w-0',
		agenda:
			'scroll-thin min-h-0 overflow-y-auto rounded-[inherit] outline-hidden [&:not(:has(>*))]:p-8 [&:not(:has(>*))]:text-center [&:not(:has(>*))]:text-ink-muted'
	},
	variants: {
		variant: {
			// The views alone, for a page or a panel that already has a box.
			ghost: {},
			outline: {
				root: 'overflow-clip rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm'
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
	// Today carries the calendar's dot, under the day.
	columnHeader: `relative flex h-8 items-center justify-center gap-1 ${small} text-ink-muted first-letter:uppercase data-today:font-medium data-today:text-ink data-today:after:absolute data-today:after:bottom-0.5 data-today:after:start-1/2 data-today:after:size-1 data-today:after:-translate-x-1/2 data-today:after:rounded-full data-today:after:bg-primary data-today:after:content-['']`,
	resourceHeader: `flex h-8 items-center justify-center truncate border-s border-line px-2 ${small} font-medium`,
	allDayRow: 'gap-y-[var(--scheduler-event-gap,1px)] border-t border-line',
	allDayCell: 'border-s border-line data-weekend:bg-ink/2 not-in-data-readonly:hover:bg-hover',
	allDayLabel: `sticky! start-0 z-2 flex items-center justify-end bg-surface pe-2 text-end ${caption} text-ink-subtle`,
	axis: 'bg-surface',
	timeLabel: `pe-2 pt-px text-end ${caption} whitespace-nowrap text-ink-subtle tabular-nums`,
	slot: 'border-t border-transparent data-hour:border-line',
	column: 'border-s border-line data-weekend:bg-ink/2',
	range:
		'bg-ink/4 data-blocked:bg-transparent data-blocked:bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--line)_5px_6px)]',
	clockChange: 'bg-ink/8',
	now: "z-1 h-px bg-primary before:absolute before:-start-[3px] before:-top-[3px] before:size-1.75 before:rounded-full before:bg-primary before:content-['']",
	nowLabel: `z-1 mx-0.5 -translate-y-1/2 rounded-full bg-primary text-center whitespace-nowrap ${caption} font-medium text-on-primary tabular-nums`,
	hover: `${radius} bg-hover`,
	selection: `${radius} cursor-default overflow-hidden bg-ink/10 px-1.5 text-start ${caption} text-ink outline-hidden data-focused:shadow-focus data-invalid:bg-danger-soft data-invalid:text-danger-ink`,
	weekdays: 'border-b border-line',
	weekday: `py-1.5 text-center ${caption} text-ink-subtle first-letter:uppercase`,
	week: 'border-b border-line last:border-b-0',
	// The line between days is painted, not a border: a bar's width counts in whole cells.
	day: "group/day outline-hidden before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:w-px before:bg-line before:content-[''] first:before:hidden hover:bg-hover focus-visible:shadow-focus-inset data-focus-visible:shadow-focus-inset data-outside-month:text-ink-subtle data-weekend:not-hover:bg-ink/2",
	dayLabel: `relative inline-flex h-(--scheduler-day-label-height) min-w-8 cursor-pointer items-center justify-center px-2 ${small} tabular-nums group-data-today/day:font-medium group-data-today/day:text-ink group-data-today/day:after:absolute group-data-today/day:after:bottom-0.5 group-data-today/day:after:start-1/2 group-data-today/day:after:size-1 group-data-today/day:after:-translate-x-1/2 group-data-today/day:after:rounded-full group-data-today/day:after:bg-primary group-data-today/day:after:content-['']`,
	more: `${radius} cursor-pointer truncate px-1.5 text-start ${caption} font-medium text-ink-muted outline-hidden hover:bg-hover hover:text-ink data-focus-visible:shadow-focus`,
	agendaDay:
		'flex flex-col gap-0.5 border-b border-line p-[var(--panel-pad,0.25rem)] last:border-b-0',
	agendaHeader: `flex items-center gap-1.5 px-2 py-1 ${caption} font-medium text-ink-muted first-letter:uppercase in-data-today:text-ink in-data-today:after:size-1 in-data-today:after:rounded-full in-data-today:after:bg-primary in-data-today:after:content-['']`,
	// The edge to pull, with a short grip under the pointer, or on the event a finger tapped. A
	// short event keeps all of itself for moving under a finger.
	resizeHandle:
		"z-1 flex items-center justify-center opacity-0 group-hover/event:opacity-100 group-data-focused/event:opacity-100 touch:[@container(max-height:2.25rem)]:hidden after:rounded-full after:bg-current after:opacity-40 after:content-[''] in-data-bar:after:h-3 in-data-bar:after:w-0.5 not-in-data-bar:after:h-0.5 not-in-data-bar:after:w-4"
};
