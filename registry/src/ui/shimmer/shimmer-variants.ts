import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/** One pass of the sweep, in milliseconds: the pace of the IVF tracker's thinking line. */
export const SHIMMER_DURATION = 2200;

/**
 * The sweep, drawn on a copy of the text in `::after`: the copy is transparent but for a band of
 * the full ink, 4em wide whatever the length of the text, clipped to its letters, which crosses
 * it once a pass. The text under it stays
 * the muted ink, so between the band's edges it is the text itself that shows. The copy reads
 * `data-text` with an empty alternative after the slash, so a screen reader hears the words once.
 *
 * Settled, the band fades where it stands instead of being cut mid-letter; with reduced motion
 * there is no copy at all.
 */
const sweep = [
	'relative [--shimmer-band:4em]',
	"after:pointer-events-none after:absolute after:inset-0 after:content-[attr(data-text)_/_'']",
	'after:text-transparent after:bg-clip-text after:bg-no-repeat after:bg-[length:var(--shimmer-band)_100%]',
	'after:bg-[linear-gradient(90deg_in_oklab,transparent,var(--color-ink)_40%,var(--color-ink)_60%,transparent)]',
	'after:animate-shimmer-sweep after:transition-opacity after:duration-200 after:ease-out',
	'data-settled:after:opacity-0 data-settled:after:[animation-play-state:paused]',
	'data-reduced-motion:after:hidden motion-reduce:after:hidden'
];

/**
 * The status of an agent at work ("Thinking", "Searching…"), its words crossed by a sweep of
 * light while it runs, and settling into the plain ink when it stops.
 */
export const shimmerVariants = tv({
	slots: {
		// Muted while it works, the plain ink once it settles: done reads as a sentence.
		root: [
			'inline-flex max-w-full min-w-0 items-baseline gap-[0.375em] text-ink-muted',
			'transition-colors duration-200 ease-out data-settled:text-ink'
		],
		text: [...sweep, 'min-w-0'],
		status: 'min-w-0',
		label: [...sweep, 'inline-block whitespace-nowrap'],
		// A count beside the words, a step quieter, in figures of one width so it does not jitter.
		elapsed: [
			'shrink-0 text-ink-subtle tabular-nums',
			'transition-colors duration-200 ease-out data-settled:text-ink-muted'
		],
		// Sits on the first line's middle: as tall as the line, the mark centered in it.
		indicator: 'flex shrink-0 items-center self-center text-ink-subtle',
		dot: [
			'size-[0.375em] rounded-full bg-current',
			'not-data-settled:animate-shimmer-pulse data-reduced-motion:animate-none motion-reduce:animate-none'
		],
		spinner: 'size-[1.1em] animate-spin motion-reduce:animate-none data-reduced-motion:animate-none'
	},
	variants: {
		size: {
			sm: { root: density.text.meta },
			default: { root: density.text.row },
			lg: { root: density.text.title }
		}
	},
	defaultVariants: { size: 'default' }
});

export type ShimmerSize = NonNullable<VariantProps<typeof shimmerVariants>['size']>;

/** The mark before the words: a dot that breathes, or the kit's turning circle. */
export type ShimmerIndicatorVariant = 'dot' | 'spinner';
