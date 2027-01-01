import { field } from '@registry/lib/field-recipe';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * A list that is always in sight, with a search field at its head that filters it as one types.
 * It has no card of its own: it sits inside a panel, a card or a popover. The focus stays in the
 * search field; the arrows move a highlight through the rows.
 */
export const autocompleteVariants = tv({
	slots: {
		root: 'flex min-w-0 flex-col text-body text-ink',
		search: [
			field.listSearchBox,
			'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-45'
		],
		icon: ['pointer-events-none shrink-0 text-ink-subtle', density.icon.sm],
		input: [
			'h-full min-w-0 flex-1 truncate bg-transparent text-ink outline-hidden placeholder:text-ink-subtle',
			'disabled:cursor-not-allowed'
		],
		// The rows thin out at an edge the list goes on past; a row brought into view lands clear.
		list: 'flex max-h-60 flex-col gap-0.5 overflow-y-auto data-overflows:scroll-fade-y scroll-py-6 p-[var(--panel-pad,0.25rem)] outline-hidden',
		// The primitive counts the rows once they mount, so the server takes the list for empty: the
		// row hides itself while the list holds a row, and the first paint has no "No results".
		empty: [
			density.row,
			density.text.row,
			'flex items-center ps-[calc(var(--row-px,0.375rem)+var(--icon-size-sm,0.875rem)+var(--row-gap,0.5rem)-4px)] pe-[var(--row-px,0.375rem)] text-ink-subtle select-none',
			'[[role=listbox]:has([data-item-id])_&]:hidden'
		]
	},
	variants: {
		// The box of the search: a field's looks.
		variant: {
			outline: { search: field.looks.within.outline },
			filled: { search: field.looks.within.filled },
			ghost: { search: field.looks.within.ghost },
			underline: { search: field.looks.within.underline },
			default: { search: field.looks.within.default }
		}
	},
	defaultVariants: { variant: 'filled' }
});

export type AutocompleteVariant = NonNullable<VariantProps<typeof autocompleteVariants>['variant']>;

export const autocompleteStyles = autocompleteVariants();
