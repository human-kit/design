import { tv, type VariantProps } from '@registry/lib/utils';

// The hover grey and no edge: quieter, for a hint that sits beside other words, or on a surface
// that already has edges of its own. Named as the filled field is: a grey fill, no edge.
const filled = { group: 'gap-0.5', key: 'bg-hover' };

/**
 * A key to press, written in a line of text: "Press ⌘ K to search". A combination is one
 * `<kbd>` holding a chip for each key, as the HTML spec writes it.
 */
export const kbdVariants = tv({
	slots: {
		group: 'inline-flex items-center align-baseline font-sans',
		// 16px, 18 with the outline's edges: 2px short of the 20px line of body text, so a key
		// on one line never touches a key on the next.
		key: [
			'inline-grid h-4 min-w-4 place-items-center rounded-[max(calc(4px*var(--corner-scale,1)),var(--pill-radius,0px))] px-1',
			'font-sans text-caption leading-none font-medium text-ink-muted'
		]
	},
	variants: {
		variant: {
			// A chip with the control's edge, so it reads as something on the keyboard. 4px
			// between the chips of a combination: their edges are rings outside them, and 2px
			// read as one bar.
			outline: { group: 'gap-1', key: 'bg-surface shadow-control' },
			filled,
			/**
			 * @deprecated Renamed `filled`: it draws a grey chip, and a ghost in the kit has no box
			 * at rest. Kept for one release with the same look; use `filled`.
			 */
			ghost: filled
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type KbdVariant = NonNullable<VariantProps<typeof kbdVariants>['variant']>;
