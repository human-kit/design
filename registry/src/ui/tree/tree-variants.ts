import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * Nested rows that open and close: a folder list, a chart of accounts. The tree is one tab
 * stop; the arrows move through the rows, and right and left open and close them. Each level
 * steps in by the width of the chevron, so a child's chevron sits under its parent's label.
 */
export const treeVariants = tv({
	base: [
		'flex flex-col overflow-y-auto text-body text-ink outline-hidden [--tree-indent-size:1.25rem]',
		// The 2px between rows is each row's own margin, not the tree's gap: a row that slides shut
		// takes its margin down with its height, where a gap stayed whole until the row was gone and
		// then went at once, a 2px step per row at the end of every close.
		'[&>[role]~[role]]:mt-0.5',
		// The ring shows when the keyboard reaches the tree itself, before a row takes the focus.
		'focus-visible:shadow-focus'
	],
	variants: {
		variant: {
			// Rows straight on the surface it sits on. The 4px inset is the focus halo's room: the
			// tree scrolls, so it cuts what reaches past its edge.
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

export type TreeVariant = NonNullable<VariantProps<typeof treeVariants>['variant']>;
