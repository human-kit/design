import { tv, type VariantProps } from '@registry/lib/utils';
import { progressTones } from './progress-variants';

/**
 * The bar bent into a ring, for a place too small for a bar: a row, a card's corner, beside a
 * file name. The fill runs clockwise from the top; the label and the value sit beside it, the
 * value inside it at `xl`, the one size it fits in.
 *
 * With no known end a quarter of the ring turns, at the pace of the Spinner. Where motion is
 * reduced it stands still, the whole ring a faint fill instead, as the bar does.
 */
export const progressCircleVariants = tv({
	slots: {
		root: 'inline-flex max-w-full items-center gap-2 align-middle',
		ring: 'relative grid shrink-0 place-items-center',
		// From the top, clockwise; a right-to-left page mirrors it, as the bar fills from the right.
		svg: 'absolute inset-0 size-full -rotate-90 rtl:-scale-y-100',
		track: 'fill-none stroke-track forced-colors:stroke-[GrayText]',
		indicator: [
			'fill-none transition-[stroke-dashoffset,opacity] duration-300 ease-out motion-reduce:transition-none',
			// The round cap of an empty arc would still draw a dot.
			'data-empty:opacity-0'
		],
		spinner: [
			'origin-center animate-spin fill-none',
			'motion-reduce:animate-none motion-reduce:[stroke-dasharray:none] motion-reduce:opacity-30'
		],
		label: 'min-w-0 truncate text-ink-muted',
		// As wide as "100%" from the start: a value counting up does not push what follows it.
		value: 'min-w-[2.75em] shrink-0 text-ink-muted tabular-nums',
		center: 'relative font-medium text-ink tabular-nums'
	},
	variants: {
		size: {
			sm: { ring: 'size-4', label: 'text-small', value: 'text-small' },
			default: { ring: 'size-5', label: 'text-body', value: 'text-body' },
			lg: { ring: 'size-8', label: 'text-body', value: 'text-body' },
			xl: { root: 'gap-3', ring: 'size-12', label: 'text-body', center: 'text-small' }
		},
		tone: {
			primary: { indicator: progressTones.primary.stroke, spinner: progressTones.primary.stroke },
			success: { indicator: progressTones.success.stroke, spinner: progressTones.success.stroke },
			warning: { indicator: progressTones.warning.stroke, spinner: progressTones.warning.stroke },
			danger: { indicator: progressTones.danger.stroke, spinner: progressTones.danger.stroke }
		}
	},
	defaultVariants: { size: 'default', tone: 'primary' }
});

export type ProgressCircleSize = NonNullable<VariantProps<typeof progressCircleVariants>['size']>;

/** The box and the stroke of each size, in px: the stroke thickens as the ring grows. */
export const GEOMETRY: Record<ProgressCircleSize, { box: number; stroke: number }> = {
	sm: { box: 16, stroke: 2 },
	default: { box: 20, stroke: 2 },
	lg: { box: 32, stroke: 3 },
	xl: { box: 48, stroke: 4 }
};
