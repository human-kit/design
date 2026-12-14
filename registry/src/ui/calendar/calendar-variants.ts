import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * A month to pick a day or a stretch of days from. The month heads it and the two arrows sit
 * after it, bare until the pointer reaches them. A chosen day takes the primary fill, flat: its
 * edge and no light along the top, as a primary button at rest, since a lift on a cell this
 * small reads as a sheen. The days between the two ends of a stretch take the
 * grey of a hover and join into one band. A new month slides in from the side it came from.
 */
export const calendarVariants = tv({
	slots: {
		// On a phone the heading of two stacked months is wider than a month: it truncates rather
		// than push the calendar out of its column.
		root: 'w-fit text-body text-ink touch:max-sm:max-w-full',
		header:
			'flex h-[max(2rem,calc(var(--control-height,1.625rem)+4px))] items-center justify-between gap-2 ps-2 pe-0.5',
		heading: ['min-w-0 truncate font-medium first-letter:uppercase', density.text.row],
		nav: 'flex items-center gap-0.5',
		// The months side by side; the gaps between the rows of a month are 2px, and the days of a
		// row touch, so a stretch is one band. Two months do not fit a phone side by side: there
		// they stack, as the lists of a transfer list do.
		grid: [
			'flex gap-4 select-none touch:max-sm:flex-col',
			'[&_table]:border-separate [&_table]:border-spacing-x-0 [&_table]:border-spacing-y-0.5'
		],
		headerCell: [
			density.dayWidth,
			density.text.caption,
			'h-[calc(var(--caption-leading,1rem)+0.5rem)] text-center font-normal text-ink-subtle'
		],
		cell: [
			density.day,
			density.text.label,
			// The days sit 2px further in than a panel's rows, so their corner is a row's less 2px:
			// the first and last of the month run parallel to the calendar's corner.
			'relative grid cursor-default place-items-center rounded-[calc(var(--row-radius,0.5rem)-2px)] tabular-nums outline-hidden transition-ink',
			'hovered:bg-hover data-pressed:bg-hover data-focus-visible:shadow-focus',
			// Today: a dot under the number.
			"data-today:after:pointer-events-none data-today:after:absolute data-today:after:bottom-0.5 data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-primary data-today:after:content-['']",
			// The hover deepens the fill through the variable, so the edge, drawn in the fill, deepens with it.
			'data-selected:bg-primary data-selected:text-on-primary data-selected:shadow-primary-pressed data-selected:hovered:[--primary:var(--primary-hover)]',
			'data-today:data-selected:after:bg-on-primary',
			// Between the two ends: the band, square where it meets its neighbours.
			'data-in-range:not-data-range-start:not-data-range-end:rounded-none data-in-range:not-data-range-start:not-data-range-end:bg-hover',
			'data-in-range:not-data-range-start:not-data-range-end:text-ink data-in-range:not-data-range-start:not-data-range-end:shadow-none',
			'data-range-start:not-data-range-end:rounded-e-none data-range-end:not-data-range-start:rounded-s-none',
			// A day of the month around it, and a day that cannot be taken: quiet, no strike
			// through, as a month that is mostly taken reads as an error with one.
			'data-outside-month:text-ink-subtle',
			'data-disabled:cursor-not-allowed data-disabled:text-ink-subtle data-disabled:opacity-45 data-disabled:hovered:bg-transparent'
		]
	},
	variants: {
		variant: {
			// The month alone, for a popover or a card that already has a box.
			ghost: {},
			// On a card of its own, for a month standing on the page.
			outline: {
				root: 'rounded-[var(--panel-radius,0.75rem)] bg-surface p-[calc(var(--panel-pad,0.25rem)+2px)] shadow-sm'
			},
			// On a soft grey with no edge, as a filled field: a month that stands apart from the
			// page without the weight of a card.
			filled: {
				root: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4 p-[calc(var(--panel-pad,0.25rem)+2px)]'
			}
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type CalendarVariant = NonNullable<VariantProps<typeof calendarVariants>['variant']>;
