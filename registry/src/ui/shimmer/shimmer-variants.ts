import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/** One pass of the sweep, in milliseconds: the pace of the IVF tracker's thinking line. */
export const SHIMMER_DURATION = 2200;

/**
 * The sweep, drawn on a copy of the text in `::after`: the copy is transparent but for a band of
 * the full ink, 4em wide whatever the length of the text, clipped to its letters, which crosses
 * it once a pass. The text under it stays the muted ink, so between the band's edges it is the
 * text itself that shows. The copy reads
 * `data-text` with an empty alternative after the slash, so a screen reader hears the words once.
 *
 * When the work stops, the band fades where it is (see `shimmer-settle.ts`). With reduced motion
 * there is no copy at all.
 */
const sweep = [
	'relative [--shimmer-band:4em]',
	// A label longer than its line ends in an ellipsis, the copy with it. `clip` rather than
	// `hidden`, which would move the baseline of an inline-block.
	'overflow-x-clip text-ellipsis whitespace-nowrap',
	'after:overflow-x-clip after:text-ellipsis',
	"after:pointer-events-none after:absolute after:inset-0 after:content-[attr(data-text)_/_'']",
	'after:text-transparent after:bg-clip-text after:bg-no-repeat after:bg-[length:var(--shimmer-band)_100%]',
	'after:bg-[linear-gradient(90deg_in_oklab,transparent,var(--color-ink)_40%,var(--color-ink)_60%,transparent)]',
	'after:animate-shimmer-sweep after:transition-opacity after:duration-200 after:ease-out',
	'not-data-active:after:opacity-0 data-settled:after:[animation-play-state:paused]',
	'data-reduced-motion:after:hidden motion-reduce:after:hidden'
];

/**
 * Muted while it works, the plain ink once it stops: done reads as a sentence. The ink turns as
 * the finished line fades in, after the old one has faded out.
 */
const ink = [
	'text-ink-muted not-data-active:text-ink',
	'transition-colors duration-(--shimmer-in) delay-(--shimmer-out) ease-out'
];

/**
 * The status of an agent at work ("Thinking", "Searching…"), its words crossed by a sweep of
 * light while it runs, and settling into the plain ink when it stops.
 */
export const shimmerVariants = tv({
	slots: {
		// The two halves of the stop's crossfade, shorter with reduced motion, and the moment between
		// them when the line, faded out, takes its new layout: a frame ahead of the fade-in.
		root: [
			'relative inline-flex w-fit max-w-full min-w-0 items-baseline gap-[0.375em]',
			'[--shimmer-out:120ms] [--shimmer-in:180ms] [--shimmer-gap:calc(var(--shimmer-out)*0.85)]',
			'motion-reduce:[--shimmer-out:60ms] motion-reduce:[--shimmer-in:90ms]',
			...ink
		],
		// One line: the copy that fades out over it is one line too.
		text: [...sweep, ...ink, 'min-w-0'],
		status: [...ink, 'min-w-0'],
		label: [...sweep, ...ink, 'inline-block max-w-full'],
		// A count beside the words, a step quieter, in figures of one width so it does not jitter.
		elapsed: [
			'shrink-0 text-ink-subtle tabular-nums not-data-active:text-ink-muted',
			'transition-colors duration-(--shimmer-in) delay-(--shimmer-out) ease-out'
		],
		// Sits on the first line's middle. When the work stops it fades a little ahead of the words,
		// without shrinking, and its room (its own and the gap after it) closes in the gap of the
		// crossfade, when the line is not drawn: the words never move under the eye.
		indicator: [
			'flex shrink-0 items-center justify-center self-center overflow-clip text-ink-subtle',
			'transition-[opacity,width,margin] ease-out duration-[var(--shimmer-in),0ms,0ms]',
			'delay-[var(--shimmer-out),var(--shimmer-gap),var(--shimmer-gap)]',
			'not-data-active:me-[-0.375em] not-data-active:w-0 not-data-active:opacity-0',
			'not-data-active:duration-[calc(var(--shimmer-out)*0.75),0ms,0ms]',
			'not-data-active:delay-[0ms,var(--shimmer-gap),var(--shimmer-gap)]'
		],
		dot: [
			'size-[0.375em] shrink-0 rounded-full bg-current',
			'not-data-settled:animate-shimmer-pulse data-reduced-motion:animate-none motion-reduce:animate-none'
		],
		spinner: [
			'size-[1.1em] shrink-0 animate-spin',
			'data-settled:animate-none data-reduced-motion:animate-none motion-reduce:animate-none'
		]
	},
	variants: {
		variant: {
			dot: { indicator: 'w-[0.375em]' },
			spinner: { indicator: 'w-[1.1em]' }
		},
		size: {
			sm: { root: density.text.meta },
			default: { root: density.text.row },
			lg: { root: density.text.title }
		}
	},
	defaultVariants: { size: 'default', variant: 'dot' }
});

export type ShimmerSize = NonNullable<VariantProps<typeof shimmerVariants>['size']>;

/** The mark before the words while the work runs: a dot that breathes, or the turning circle. */
export type ShimmerIndicatorVariant = 'dot' | 'spinner';
