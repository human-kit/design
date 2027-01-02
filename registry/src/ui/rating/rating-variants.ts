import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A row of stars. Each star is two copies of the same shape: a faint one underneath, and the
 * amber one on top, cut by `--rating-item-fill`, so a half value shows half a star. The pointer
 * fills the stars up to it before a press, and the output beside the label follows it. A press
 * can be dragged across them, and the star under it grows, as in a dock.
 */
export const ratingVariants = tv({
	slots: {
		root: 'flex flex-col gap-1 data-disabled:opacity-45',
		header: 'flex items-baseline justify-between gap-3',
		// Every text the value can take sits in one cell, unseen, so the output is as wide as the
		// widest of them: the row keeps its width while the pointer moves, and a centred rating
		// does not shift when "4" turns into "4.5".
		output: 'ms-auto grid shrink-0 text-end text-body text-ink-muted tabular-nums',
		outputText: 'col-start-1 row-start-1',
		outputSizer: 'invisible col-start-1 row-start-1',
		// With half steps the whole row is one slider and takes the ring; with whole steps each
		// star is a radio and takes its own.
		items: [
			'-ms-0.5 flex w-fit items-center rounded-[max(calc(0.5rem*var(--corner-scale,1)),var(--pill-radius,0px))] corner-control transition-shadow duration-150 ease-out',
			'in-[[role=slider][data-focus-visible]]:shadow-focus'
		],
		item: [
			// A star is its own 44px target on a touch device: a hit area grown past it would
			// overlap the next star's and give the tap to the wrong one. A read-only or disabled
			// rating takes no tap, thus keeps its stars together, as a score shown in a list.
			'relative grid shrink-0 cursor-pointer place-items-center rounded-[max(calc(0.5rem*var(--corner-scale,1)),var(--pill-radius,0px))] corner-control p-0.5 outline-hidden touch:not-data-readonly:not-data-disabled:size-(--tap-target)',
			'transition-shadow duration-150 ease-out motion-reduce:transition-none',
			'data-focus-visible:shadow-focus',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default'
		],
		// What grows under a drag is inside the item: the item is what the pointer is measured
		// against, and it keeps its size. The growth itself is in the component's style.
		star: 'relative grid place-items-center',
		// Faded as a whole, not by its colour: a see-through colour doubles where the stroke laps
		// over the fill and draws an edge.
		empty:
			'fill-current stroke-current stroke-[1.5] text-ink opacity-7 dark:opacity-15 forced-colors:fill-transparent forced-colors:opacity-100',
		// The filled copy, cut from the far end back to the fill; mirrored when the text runs
		// right to left.
		full: [
			'absolute fill-current stroke-current stroke-[1.5] text-warning-solid forced-colors:text-[Highlight]',
			'[clip-path:inset(0_calc((1-var(--rating-item-fill))*100%)_0_0)]',
			'rtl:[clip-path:inset(0_0_0_calc((1-var(--rating-item-fill))*100%))]'
		]
	},
	variants: {
		size: {
			sm: { empty: 'size-4', full: 'size-4' },
			default: { empty: 'size-5', full: 'size-5' },
			lg: { empty: 'size-6', full: 'size-6' }
		}
	},
	defaultVariants: { size: 'default' }
});

export type RatingSize = NonNullable<VariantProps<typeof ratingVariants>['size']>;
