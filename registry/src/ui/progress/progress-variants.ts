import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The colour of the fill, shared by the bar and the ring. The `-ink` tokens, not the solids:
 * the fill carries the value, thus it has to hold 3:1 on every ground, in both themes.
 */
export const progressTones = {
	primary: {
		bg: 'bg-primary-ink forced-colors:bg-[Highlight]',
		stroke: 'stroke-primary-ink forced-colors:stroke-[Highlight]'
	},
	success: {
		bg: 'bg-success-ink forced-colors:bg-[Highlight]',
		stroke: 'stroke-success-ink forced-colors:stroke-[Highlight]'
	},
	warning: {
		bg: 'bg-warning-ink forced-colors:bg-[Highlight]',
		stroke: 'stroke-warning-ink forced-colors:stroke-[Highlight]'
	},
	danger: {
		bg: 'bg-danger-ink forced-colors:bg-[Highlight]',
		stroke: 'stroke-danger-ink forced-colors:stroke-[Highlight]'
	}
} as const;

export type ProgressTone = keyof typeof progressTones;

/**
 * A thin track with the fill running from the start edge. Above it, when there is one, the
 * label and the value on one line: the label in ink, the value quieter at the end.
 *
 * With no known end (`value={null}`) a stretch of the fill crosses the track again and again.
 * Where motion is reduced it stands still, the whole track a faint fill instead.
 *
 * With `segments` the track splits into that many equal steps, each filling in turn: for a
 * task counted in steps, as a form of four pages.
 */
export const progressVariants = tv({
	slots: {
		root: 'flex w-full flex-col gap-1.5',
		header: 'flex items-baseline justify-between gap-3 text-small',
		label: 'min-w-0 truncate font-medium text-ink',
		value: 'ms-auto shrink-0 text-ink-muted tabular-nums',
		track:
			'w-full rounded-full bg-track forced-colors:forced-color-adjust-none forced-colors:bg-[GrayText]',
		indicator: [
			'rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
			'data-indeterminate:absolute data-indeterminate:inset-y-0 data-indeterminate:w-2/5',
			'data-indeterminate:animate-progress-slide',
			'motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-30'
		],
		steps: 'flex w-full gap-0.5',
		step: 'relative flex-1 overflow-hidden rounded-full bg-track forced-colors:forced-color-adjust-none forced-colors:bg-[GrayText]',
		stepFill: [
			'absolute inset-y-0 start-0 rounded-full',
			'transition-[width] duration-300 ease-out motion-reduce:transition-none'
		]
	},
	variants: {
		size: {
			sm: { track: 'h-1', step: 'h-1' },
			default: { track: 'h-1.5', step: 'h-1.5' }
		},
		tone: {
			primary: { indicator: progressTones.primary.bg, stepFill: progressTones.primary.bg },
			success: { indicator: progressTones.success.bg, stepFill: progressTones.success.bg },
			warning: { indicator: progressTones.warning.bg, stepFill: progressTones.warning.bg },
			danger: { indicator: progressTones.danger.bg, stepFill: progressTones.danger.bg }
		}
	},
	defaultVariants: { size: 'default', tone: 'primary' }
});

export type ProgressSize = NonNullable<VariantProps<typeof progressVariants>['size']>;

/**
 * Where a value sits in the range, from 0 to 100, held at the ends as the primitive holds it.
 * Worked out here and not read from `bind:context`: the server renders the shape before a
 * binding comes back, and the arc or the steps would be drawn empty until the page hydrates.
 */
export function progressPercent(value: number | null, min: number, max: number) {
	if (value === null || !Number.isFinite(value) || !(max > min)) return 0;
	return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

/** How much of step `index` (of `count`) a task at `percent` has filled, from 0 to 100. */
export function stepFill(percent: number, index: number, count: number) {
	return Math.min(100, Math.max(0, percent * count - index * 100));
}
