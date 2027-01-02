/**
 * The search at the head of a panel: one for the command palette and the pickers' dialogs and
 * sheets. It is a box of the field's looks, filled unless it says another, as every search is.
 * No halo: it is the panel's one field and has the focus all along.
 */
import { field, type FieldVariant } from '@registry/lib/field-recipe';

export const searchHead = (variant: FieldVariant = 'filled') => ({
	box: [
		'mx-3 my-2 flex h-10 shrink-0 cursor-text items-center gap-2.5 px-3 touch:h-11',
		'corner-control rounded-[max(var(--control-radius,0.625rem),var(--pill-radius,0px))]',
		field.looks.within[variant]
	].join(' '),
	icon: 'text-ink-muted size-4 shrink-0',
	input:
		'text-heading text-ink placeholder:text-ink-subtle h-full min-w-0 flex-1 bg-transparent outline-hidden'
});
