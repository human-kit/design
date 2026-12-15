import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { drag } from '@registry/lib/drag';

/**
 * A board of columns, each a tray of cards. A card moves in its column or to another one, and a
 * column moves along the board by its header, with a mouse, a finger or the keyboard. The drag
 * is the sortable list's: the cards and the columns slide out of the way, and the room they open
 * is where the item lands.
 */
export const kanbanVariants = tv({
	slots: {
		// As wide as its box and no wider: a board that grows to its columns would push past a
		// centred container on both sides, its first column out of reach of the scroll.
		root: 'w-full min-w-0',
		// The row of columns, scrolled sideways when it is wider than its box. The room around the
		// columns keeps their rings and lifted copies from being cut by the scroll. The columns run
		// as tall as the tallest: a card dropped under the last card of a short one lands there.
		board: 'flex w-full items-stretch gap-2 overflow-x-auto overscroll-x-contain p-1',
		// A tray on the filled grey, one inset around its header and cards. While a card from
		// another column is over it, the tray is a shade deeper: neutral, as every state of the kit.
		// Its copy under the pointer needs a ground of its own, as the grey is see-through.
		column: [
			'group/column relative flex w-68 shrink-0 flex-col rounded-[var(--panel-radius,0.75rem)] bg-ink/4 p-[var(--panel-pad,0.25rem)] text-body text-ink',
			'transition-[background-color] duration-150 ease-out',
			'data-receiving:bg-ink/7',
			drag.shiftX,
			drag.carried,
			drag.transition,
			drag.placeholder,
			'data-dragging:bg-canvas data-dragging:bg-linear-to-b data-dragging:from-ink/4 data-dragging:to-ink/4 data-dragging:shadow-md',
			'data-lifted:bg-canvas data-lifted:bg-linear-to-b data-lifted:from-ink/4 data-lifted:to-ink/4',
			'data-lifted:shadow-lg data-lifted:rotate-1 starting:data-lifted:shadow-none starting:data-lifted:rotate-0 motion-reduce:data-lifted:rotate-0',
			drag.lift
		],
		// The header and the controls beside it: the controls are not in the header, which is the
		// grip of the column and a button for a screen reader.
		head: 'flex items-center gap-0.5',
		// A section row set in the tray, the accordion's height: the title, and the count at its end.
		// The grey under the pointer says the column can be picked up; a locked one cannot.
		header: [
			density.section,
			density.rowRadius,
			'flex min-w-0 flex-1 cursor-grab items-center gap-1.5 px-2 outline-hidden select-none',
			'transition-ink hover:bg-hover data-focus-visible:shadow-focus',
			'data-disabled:cursor-default data-disabled:hover:bg-transparent'
		],
		lock: ['shrink-0 text-ink-subtle', density.icon.sm],
		title: ['min-w-0 flex-1 truncate font-medium', density.text.row],
		// The transfer list's count chip, so a number holds the same room on both sides of it. A pill:
		// it sits a few pixels inside a rounded row, and a round end follows any corner. Full,
		// it takes the warning tone: the column takes no more cards until one leaves.
		count: [
			'grid shrink-0 place-items-center rounded-full bg-ink/5 px-1.5 text-ink-muted tabular-nums',
			density.text.caption,
			'h-[calc(var(--caption-leading,1rem)+0.25rem)] min-w-[calc(var(--caption-leading,1rem)+0.25rem)]',
			'group-data-full/column:bg-warning-soft group-data-full/column:text-warning-ink'
		],
		// The cards, one inset apart and one inset under the header. The list grows at its end by
		// the room a card from another column needs, so the last card does not slide out of the tray.
		// A drag aims with the box of the list: it fills the rest of the tray, down to its foot, and
		// out to half the gap on each side, so the lists of a board meet and a card whose centre
		// leaves one column is over the next at once. The first and the last stop at the board's
		// edge, so the board scrolls no further. The padding gives the room back to the cards.
		cards: [
			'relative flex min-h-[calc(4rem+var(--panel-pad,0.25rem))] flex-1 flex-col gap-[var(--panel-pad,0.25rem)] pt-[var(--panel-pad,0.25rem)]',
			'-mx-[calc(var(--panel-pad,0.25rem)+0.25rem)] px-[calc(var(--panel-pad,0.25rem)+0.25rem)]',
			'group-first/column:-ms-[var(--panel-pad,0.25rem)] group-first/column:ps-[var(--panel-pad,0.25rem)]',
			'group-last/column:-me-[var(--panel-pad,0.25rem)] group-last/column:pe-[var(--panel-pad,0.25rem)]',
			'-mb-[var(--panel-pad,0.25rem)] pb-[var(--panel-pad,0.25rem)]',
			'data-[dragging=true]:pb-[calc(var(--panel-pad,0.25rem)+max(0px,var(--sortable-list-shift,0px)))]',
			drag.listRoom
		],
		// What an empty column says: a dashed place to drop, gone under a card about to land.
		empty: [
			'pointer-events-none absolute inset-x-[calc(var(--panel-pad,0.25rem)+0.25rem)] group-first/column:start-[var(--panel-pad,0.25rem)] group-last/column:end-[var(--panel-pad,0.25rem)] top-[var(--panel-pad,0.25rem)] h-[calc(4rem-var(--panel-pad,0.25rem))] grid place-items-center rounded-[var(--row-radius,0.5rem)] border border-dashed border-line-strong/70 px-3 text-center text-ink-subtle',
			density.text.caption,
			'[[data-drop-target=true]>&]:hidden [[data-sortable-list]:has(>[data-sortable-item])>&]:hidden'
		],
		// A card: a raised surface on the tray, its edge and a contact shadow; the raised one, as in
		// dark a plain surface is the tray's own shade. Its text is the row's; what it holds beyond
		// that is the app's. A card that cannot move lies flat, its edge only.
		card: [
			'group/item relative flex flex-col gap-1 touch:gap-0.5 rounded-[var(--row-radius,0.5rem)] bg-overlay px-2.5 py-2 text-ink shadow-xs outline-hidden select-none',
			density.text.row,
			'transition-[box-shadow] duration-150 ease-out',
			'not-has-[[data-sortable-handle]]:cursor-grab',
			'[&:not([data-dragging=true]_*)]:hover:shadow-sm',
			'not-has-[[data-sortable-handle]]:data-focus-visible:shadow-[var(--shadow-xs),var(--shadow-focus)]',
			'data-disabled:cursor-default! data-disabled:text-ink-muted data-disabled:shadow-2xs data-disabled:hover:shadow-2xs',
			// Carried by the keyboard, the card floats above the rest.
			'data-dragging:shadow-md not-has-[[data-sortable-handle]]:data-dragging:data-focus-visible:shadow-[var(--shadow-md),var(--shadow-focus)]',
			// The menu of moves sits in the card's top corner, out of the text's way, a panel's room
			// in: the card is its panel, so its corner is the card's less that room, and the two run
			// parallel. It still covers the first line.
			'[&_[data-sortable-move-targets]]:absolute [&_[data-sortable-move-targets]]:end-[var(--panel-pad,0.25rem)]',
			'[&_[data-sortable-move-targets]]:top-[var(--panel-pad,0.25rem)]',
			'[&_[data-sortable-move-targets]]:rounded-[calc(var(--row-radius,0.5rem)-var(--panel-pad,0.25rem))]',
			'has-[[data-sortable-move-targets]]:pe-8',
			drag.shiftY,
			drag.carried,
			drag.transition,
			drag.placeholder,
			// The copy under the pointer tilts a little as it lifts, as a card taken off a table.
			'data-lifted:bg-overlay data-lifted:shadow-lg data-lifted:rotate-2 starting:data-lifted:shadow-xs starting:data-lifted:rotate-0 motion-reduce:data-lifted:rotate-0',
			drag.lift
		],
		// A card's grip stands a panel's room in from its side, not a row's 2px: its corner is the
		// card's less that room.
		handle: [drag.handle, 'rounded-[calc(var(--row-radius,0.5rem)-var(--panel-pad,0.25rem))]'],
		overlay: 'z-50'
	}
});
