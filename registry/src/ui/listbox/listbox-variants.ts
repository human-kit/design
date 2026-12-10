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
			ghost: 'rounded-lg p-[var(--panel-pad,0.25rem)]',
			// A card of its own around the rows.
			outline:
				'rounded-[var(--panel-radius,0.75rem)] bg-surface p-[var(--panel-pad,0.25rem)] shadow-sm',
			// On a soft grey with no edge, as a filled field: lighter than a card.
			filled: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4 p-[var(--panel-pad,0.25rem)]'
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type ListboxVariant = NonNullable<VariantProps<typeof listboxVariants>['variant']>;
