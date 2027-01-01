import { cn, tv } from '@registry/lib/utils';
import { badgeVariants } from '@registry/ui/badge';

/**
 * Items on one line, as many as fit; the rest counted in a chip at the end. With `getLabel`,
 * the chip is a button that opens what it hides in a popover, by tap, click or key.
 */
export const overflowRowVariants = tv({
	slots: {
		// The primitive clips the row sideways, which would cut the chips' edges and the focus halo
		// at its ends: 4px of padding holds them, and as much negative margin keeps the row in line.
		root: '-mx-1 flex min-w-0 items-center gap-1 px-1',
		// The plain badge, the count in muted ink: it reads as one more item of the row.
		more: cn(
			badgeVariants({ variant: 'outline', dot: false }),
			'text-ink-muted tabular-nums outline-hidden transition-[color,box-shadow] duration-150 ease-out'
		),
		// A finger gets more room to press than the badge draws.
		moreButton: [
			'relative cursor-default hover:text-ink focus-visible:shadow-focus aria-expanded:text-ink',
			'touch:after:absolute touch:after:-inset-x-1 touch:after:-inset-y-2'
		],
		// The primitive lays the row out before the first paint and then sets `data-measured`.
		// Without JavaScript nothing measures: the edge cuts the last item, and the fade makes
		// the cut read as "more to the right". A mask clips to the box, and the outline badges'
		// ring stands outside it: 2px of padding above and below, given back by the margin.
		unmeasured:
			'not-data-measured:-my-0.5 not-data-measured:py-0.5 not-data-measured:mask-[linear-gradient(to_right,black_calc(100%-1.5rem),transparent)] rtl:not-data-measured:mask-[linear-gradient(to_left,black_calc(100%-1.5rem),transparent)]'
	}
});
