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
 * When the work stops, the band first runs out its pass, quickly (see `shimmer-settle.ts`), then
 * fades as the line settles. With reduced motion there is no copy at all.
 */
const sweep = [
	'relative [--shimmer-band:4em]',
	"after:pointer-events-none after:absolute after:inset-0 after:content-[attr(data-text)_/_'']",
	'after:text-transparent after:bg-clip-text after:bg-no-repeat after:bg-[length:var(--shimmer-band)_100%]',
	'after:bg-[linear-gradient(90deg_in_oklab,transparent,var(--color-ink)_40%,var(--color-ink)_60%,transparent)]',
	'after:animate-shimmer-sweep after:transition-opacity after:duration-300 after:ease-(--ease-out-strong)',
	'data-settled:after:opacity-0 data-settled:after:[animation-play-state:paused]',
	'data-reduced-motion:after:hidden motion-reduce:after:hidden'
];

/**
 * Muted while it works, the plain ink once it stops: done reads as a sentence. The ink eases in a
 * beat after the stop, under the label's crossfade. Each part carries it, not only the root: an
 * inherited colour would be held by the Morph of the line while it plays.
 */
const ink = [
	'text-ink-muted transition-colors duration-350 ease-(--ease-out-strong) not-data-active:text-ink',
	'not-data-active:delay-60 motion-reduce:duration-150 motion-reduce:not-data-active:delay-0'
];

/**
 * The status of an agent at work ("Thinking", "Searching…"), its words crossed by a sweep of
 * light while it runs, and settling into the plain ink when it stops.
 */
export const shimmerVariants = tv({
	slots: {
		// As wide as its words, also in a column that would stretch it: its width is what eases.
		root: ['relative inline-flex w-fit max-w-full min-w-0 items-baseline gap-[0.375em]', ...ink],
		// One line: a label that wrapped while the line's width eases would jump in height.
		text: [...sweep, ...ink, 'min-w-0 whitespace-nowrap'],
		status: [...ink, 'min-w-0'],
		label: [...sweep, ...ink, 'inline-block whitespace-nowrap'],
		// A count beside the words, a step quieter, in figures of one width so it does not jitter.
		// It turns a beat after the words.
		elapsed: [
			'shrink-0 text-ink-subtle tabular-nums',
			'transition-colors duration-350 ease-(--ease-out-strong) not-data-active:text-ink-muted',
			'not-data-active:delay-100 motion-reduce:duration-150 motion-reduce:not-data-active:delay-0'
		],
		// Sits on the first line's middle. When the work stops its breath comes to rest, it fades and
		// shrinks away, and its room closes with the line's width (its own and the gap after it),
		// clipping it rather than letting it run over the words.
		indicator: [
			'flex shrink-0 items-center justify-center self-center overflow-clip text-ink-subtle',
			'transition-[width,margin,opacity,scale] ease-(--ease-glide)',
			'duration-[350ms,350ms,200ms,200ms] not-data-active:delay-[0ms,0ms,40ms,40ms]',
			'not-data-active:me-[-0.375em] not-data-active:w-0 not-data-active:scale-50 not-data-active:opacity-0',
			'motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:not-data-active:delay-0'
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
