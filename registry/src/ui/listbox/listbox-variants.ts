import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A list that stays on the page, for picking one row or several: the select's rows without
 * the field that opens them. The list takes the focus as one stop; the arrows move through it.
 */
export const listboxVariants = tv({
	base: [
		'flex flex-col gap-0.5 overflow-y-auto text-body text-ink outline-hidden',
		// The ring shows when the keyboard reaches the list itself, before a row takes the focus.
		'focus-visible:shadow-focus'
	],
	variants: {
		variant: {
			// Rows straight on the surface it sits on, for a list inside a card or a panel. The 4px
			// inset is the focus halo's room: the list scrolls, so it cuts what reaches past its edge.
			ghost: 'rounded-lg p-1',
			// A card of its own around the rows.
			outline: 'rounded-xl bg-surface p-1 shadow-sm',
			// On a soft grey with no edge, as a filled field: lighter than a card.
			filled: 'rounded-xl bg-ink/4 p-1'
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type ListboxVariant = NonNullable<VariantProps<typeof listboxVariants>['variant']>;
