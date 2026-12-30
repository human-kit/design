import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { drag } from '@registry/lib/drag';

/**
 * A list whose rows the user puts in order: by a drag with a mouse, a pen or a finger, by the
 * keyboard, or from a menu of moves. The rows are the listbox's, on the same three looks; the
 * room they open as one is carried over them is where it lands.
 */
export const sortableVariants = tv({
	slots: {
		// The 4px inset is the room of the focus ring and of the lift: a ring that reaches past the
		// list's edge is not cut. While an item from another list is over it, the list takes the
		// hover grey over whatever look it has, and grows at its end by the room the item needs.
		list: [
			'relative flex min-h-[calc(var(--row-height,1.5rem)+var(--panel-pad,0.25rem)*2)] gap-0.5 p-[var(--panel-pad,0.25rem)] text-body text-ink',
			'data-[orientation=vertical]:flex-col data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:gap-1',
			'data-[dragging=true]:data-[orientation=vertical]:pb-[calc(var(--panel-pad,0.25rem)+max(0px,var(--sortable-list-shift,0px)))]',
			'data-[dragging=true]:data-[orientation=horizontal]:pe-[calc(var(--panel-pad,0.25rem)+max(0px,var(--sortable-list-shift,0px)))]',
			// A row that wraps grows by a line instead, when the item needs a new one.
			'data-[dragging=true]:data-[orientation=horizontal]:pb-[calc(var(--panel-pad,0.25rem)+max(0px,var(--sortable-list-shift-y,0px)))]',
			'data-receiving:bg-linear-to-b data-receiving:from-hover data-receiving:to-hover',
			drag.listRoom
		],
		// A row of the list: the listbox's height, type, corner and side room. It is content, not a
		// choice, thus full ink at rest; the grey under the pointer says it can be picked up, and
		// it holds still while a drag is open, as the rows slide under the pointer.
		item: [
			density.row,
			density.text.row,
			density.rowRadius,
			density.rowPx,
			'group/item relative flex shrink-0 items-center gap-[var(--row-gap,0.5rem)] text-ink outline-hidden select-none',
			'[&:not([data-dragging=true]_*)]:hover:bg-hover',
			// A row the whole of which starts a drag shows the hand; with a grip only the grip does.
			'not-has-[[data-sortable-handle]]:cursor-grab not-has-[[data-sortable-handle]]:data-disabled:cursor-default',
			// The grip sits 2px in from the start, as a tree's chevron, so its dots line up with the
			// text of a row without one; the menu of moves sits 1px from the end, centred on the row.
			'has-[>[data-sortable-handle]]:ps-0.5 has-[>[data-sortable-handle]]:gap-1',
			'has-[>[data-sortable-move-targets]]:pe-px [&>[data-sortable-move-targets]]:ms-auto',
			// The ring goes round the row when the row takes the focus; with a grip, round the grip.
			'not-has-[[data-sortable-handle]]:data-focus-visible:shadow-focus',
			'data-disabled:text-ink-muted',
			// Carried by the keyboard, the row stands on its own panel above the rest.
			'data-dragging:bg-overlay data-dragging:shadow-md not-has-[[data-sortable-handle]]:data-dragging:data-focus-visible:shadow-[var(--shadow-md),var(--shadow-focus)]',
			drag.carried,
			drag.transition,
			drag.placeholder,
			// The copy under the pointer: the same row, raised, flat on the way in.
			'data-lifted:bg-overlay data-lifted:shadow-lg starting:data-lifted:shadow-none',
			drag.lift
		],
		handle: drag.handle,
		// What an empty list says, in the middle of the room a row would take. Out of the flow, so
		// the list keeps its size when it goes, under an item that is about to land.
		empty: [
			'pointer-events-none absolute inset-0 grid place-items-center px-3 text-center text-ink-subtle',
			density.text.caption,
			'[[data-drop-target=true]>&]:hidden [[data-sortable-list]:has(>[data-sortable-item])>&]:hidden'
		],
		// The menu of moves: the ghost icon button, quiet until the row is under the pointer or
		// holds the focus. A device with no hover always shows it, and an open menu keeps it. The copy
		// under the pointer and an item on its way to its place keep it too, at once: without it the
		// button was missing until the item landed.
		moveTrigger: [
			'text-ink-subtle',
			'[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/item:opacity-100',
			'[@media(hover:hover)]:group-focus-within/item:opacity-100 [@media(hover:hover)]:data-pressed:opacity-100',
			'[@media(hover:hover)]:group-data-lifted/item:opacity-100',
			'[@media(hover:hover)]:group-data-settling/item:opacity-100 group-data-settling/item:transition-none',
			'group-data-dragging/item:opacity-0'
		],
		overlay: 'z-50'
	},
	variants: {
		variant: {
			// The rows straight on what holds them: a card, a panel.
			ghost: { list: 'rounded-[var(--panel-radius,0.75rem)]' },
			// A card of its own around the rows.
			outline: { list: 'rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm' },
			// On a soft grey with no edge, as a filled field.
			filled: { list: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4' }
		},
		orientation: {
			vertical: { item: drag.shiftY },
			// In a row the items read as words with no box around each: each stands on a chip of the
			// surface, its edge and a contact shadow, lifted a little more under the pointer.
			horizontal: {
				item: [
					drag.shiftX,
					'bg-surface shadow-xs transition-[box-shadow,color] [&:not([data-dragging=true]_*)]:hover:bg-surface [&:not([data-dragging=true]_*)]:hover:shadow-sm',
					'not-has-[[data-sortable-handle]]:data-focus-visible:shadow-[var(--shadow-xs),var(--shadow-focus)]'
				]
			}
		}
	},
	defaultVariants: { variant: 'outline', orientation: 'vertical' }
});

export type SortableVariant = NonNullable<VariantProps<typeof sortableVariants>['variant']>;
