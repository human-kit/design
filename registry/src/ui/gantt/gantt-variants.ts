import { timeline } from '@registry/lib/timeline-recipe';
import { tv, type VariantProps } from '@registry/lib/utils';
import type { GanttClasses } from '@human-kit/ui/gantt';

const { caption, small, radius } = timeline;

/**
 * Tasks on a time scale. Hairlines on the surface, bars in the quiet tint of a tone with the
 * done part a shade deeper, groups as a thin line, milestones as a diamond.
 */
export const ganttVariants = tv({
	slots: {
		root: [
			'group/gantt flex min-w-0 flex-col text-body text-ink data-dragging:cursor-grabbing data-dragging:select-none',
			// The geometry, grown for a finger so a bar stays easy to hit.
			'[--gantt-bar-height:1.25rem] [--gantt-indent:1rem] [--gantt-label-width:14rem] [--gantt-row-height:2rem] [--gantt-summary-height:0.375rem] [--gantt-unit-height:1.75rem]',
			'max-sm:[--gantt-label-width:9rem]',
			'touch:[--gantt-bar-height:1.75rem] touch:[--gantt-resize-size:0.625rem] touch:[--gantt-row-height:2.75rem] touch:[--gantt-unit-height:2.25rem]'
		],
		toolbar: timeline.toolbar,
		heading: timeline.heading,
		chart:
			// The units are drawn whole, so the last one runs past the end: cut there, or it would
			// make the chart scroll into a strip with no rows.
			'[&_[data-gantt-body]]:overflow-x-clip [&_[data-gantt-header]]:overflow-x-clip group/chart scroll-thin touch-pan-x touch-pan-y max-h-128 min-h-0 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset'
	},
	variants: {
		variant: {
			// The chart alone, for a page or a panel that already has a box.
			ghost: {},
			outline: { root: timeline.card }
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type GanttVariant = NonNullable<VariantProps<typeof ganttVariants>['variant']>;

const handle =
	"z-1 flex items-center justify-center opacity-0 group-hover/bar:opacity-100 group-data-focused/bar:opacity-100 group-data-handles-active/bar:opacity-100 group-data-dragging/bar:invisible after:h-3 after:w-0.5 after:rounded-full after:bg-current after:opacity-40 after:content-['']";

/** The header of the names starts where they do: past the toggle, where there are groups. */
export const groupedLabelHeader = 'ps-8 touch:ps-10 group-data-folded/chart:ps-2.5!';

/**
 * The title of a bar too narrow to hold it. Where each task has its row, it goes after the bar;
 * in shared rows the next bar is there, so it shows over it under the pointer or the focus. The
 * bar says its name to a screen reader either way.
 */
export const narrowTitle = {
	// Its own ground starts past where the connector leaves the bar.
	beside:
		'@max-[4.5rem]:[--gantt-bar-title-position:absolute] @max-[4.5rem]:[--gantt-bar-title-inset:100%] @max-[4.5rem]:ms-3 @max-[4.5rem]:overflow-visible @max-[4.5rem]:rounded-[var(--control-radius-sm,0.375rem)] @max-[4.5rem]:bg-surface @max-[4.5rem]:px-1 @max-[4.5rem]:text-ink-muted',
	onDemand: `@max-[3rem]:[--gantt-bar-title-position:absolute] @max-[3rem]:[--gantt-bar-title-inset:100%] @max-[3rem]:z-3 @max-[3rem]:ms-1 @max-[3rem]:hidden @max-[3rem]:overflow-visible @max-[3rem]:rounded-[var(--control-radius-sm,0.375rem)] @max-[3rem]:bg-overlay @max-[3rem]:px-1.5 @max-[3rem]:text-ink @max-[3rem]:shadow-md @max-[3rem]:group-hover/bar:block @max-[3rem]:group-data-focused/bar:block`
};

/** The kit's class for each element that the chart makes. */
export const ganttClasses: Required<GanttClasses> = {
	// The header and the names stay while the rest scrolls under them: both take an opaque ground.
	header: 'border-b border-line bg-surface',
	labelHeader: `flex items-end border-e border-line bg-surface px-2 pb-1.5 ${caption} font-medium text-ink-muted`,
	axis: '',
	columnGroup: `flex items-center border-s border-line px-2 ${caption} font-medium whitespace-nowrap text-ink-muted first-letter:uppercase`,
	// Today carries the calendar's dot, under the unit.
	columnHeader: `flex items-center justify-center border-s border-line ${caption} text-ink-subtle tabular-nums data-weekend:bg-ink/2 data-today:font-medium data-today:text-ink data-today:after:absolute data-today:after:bottom-0.5 data-today:after:start-1/2 data-today:after:size-1 data-today:after:-translate-x-1/2 data-today:after:rounded-full data-today:after:bg-primary data-today:after:content-['']`,
	column: 'border-s border-line/60 data-weekend:bg-ink/2',
	// The line is painted, not a border, so the name is as tall as the row and no link shows
	// through between two names.
	row: "group/row hover:bg-hover after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line after:content-['']",
	// The hover is see-through, so the name lays it over its own ground.
	label: `touch-pan-y overflow-hidden border-e border-b border-line bg-surface px-2 outline-hidden group-hover/row:bg-[linear-gradient(var(--hover),var(--hover))] data-focus-visible:shadow-focus-inset ${small}`,
	toggle: `me-1 grid size-5 place-items-center ${radius} text-ink-subtle transition-ink hover:bg-hover hover:text-ink [&>svg]:size-3.5 [&>svg]:transition-[rotate] [&>svg]:duration-200 [&>svg]:ease-(--ease-out-strong) motion-reduce:[&>svg]:transition-none touch:size-7 touch:[&>svg]:size-4`,
	bar: [
		'group/bar @container flex min-w-0 cursor-pointer items-center outline-hidden hover:z-2 select-none data-editable:cursor-grab',
		`${radius} ${small}`,
		timeline.drag,
		'transition-[filter,opacity,scale]! active:scale-[0.97] data-editable:active:scale-100',
		// The slot a lifted bar would take glides from one to the next, unseen while it is in the air.
		'data-preview:transition-[inset-inline-start,width]! data-preview:duration-(--duration-spring-snappy) data-preview:ease-spring-snappy',
		'data-lifted:shadow-xl data-lifted:opacity-100 data-lifted:transition-none! in-data-lifting:data-preview:border in-data-lifting:data-preview:border-current in-data-lifting:data-preview:border-dashed in-data-lifting:data-preview:shadow-none in-data-lifting:data-preview:[&>*]:invisible in-data-lifting:data-dragging:opacity-20',
		'data-handles-active:z-2 data-focus-visible:z-2 data-focus-visible:shadow-focus data-pending:opacity-60',
		// The part that is done.
		'before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:w-(--gantt-progress,0%) before:rounded-s-[inherit] before:bg-current before:opacity-15 data-complete:before:rounded-[inherit]',
		// A group: a thin line over its tasks, opaque so no grid line shows through.
		'data-summary:rounded-full data-summary:bg-[color-mix(in_oklab,var(--ink)_15%,var(--surface))]! data-summary:before:rounded-[inherit] data-summary:before:bg-[color-mix(in_oklab,var(--ink)_52%,var(--surface))] data-summary:before:opacity-100',
		// A milestone: a diamond on its day.
		'data-milestone:overflow-visible data-milestone:bg-transparent! data-milestone:before:inset-[15%] data-milestone:before:w-auto data-milestone:before:rotate-45 data-milestone:before:rounded-[0.1875rem] data-milestone:before:opacity-100 data-milestone:data-focus-visible:rounded-full'
	].join(' '),
	// The primitive makes it sticky inline. `titles.ts` holds it beside the names instead, cut with
	// an ellipsis, and a narrow bar puts it outside: both need the position back.
	barTitle:
		'[--gantt-bar-title-inset:auto] [--gantt-bar-title-position:relative] truncate px-2 font-medium group-data-handles-active/bar:ps-3 group-data-summary/bar:hidden',
	resizeHandle: `${handle} group-data-summary/bar:hidden`,
	link: '[stroke-width:1.25] [stroke-linecap:round] [stroke-linejoin:round] [transition:d_220ms_var(--ease-out-strong)] motion-reduce:transition-none text-ink-subtle data-broken:text-danger-ink data-broken:[stroke-dasharray:4_2]',
	// Under the bars and their titles, which it would cross: the primitive draws it over them.
	now: `${timeline.now} w-px z-0!`,
	// Across the lower edge of the header, clear of the month and of the unit it marks, and under
	// the header of the names.
	nowLabel: `${timeline.nowLabel} z-0 translate-y-1/2 px-1.5`
};
