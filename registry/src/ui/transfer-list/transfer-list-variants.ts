import { field, fieldSize } from '@registry/lib/field-recipe';
import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { optionCheck } from '@registry/lib/option-check';

/**
 * Two cards of rows with the move buttons between them. Each card is a list of its own: one
 * tab stop, the arrows inside, Shift for a range. A double click, or Ctrl or Cmd with Enter,
 * sends a row across; the buttons send what is chosen, or everything.
 */
export const transferListVariants = tv({
	slots: {
		// A container, so the lists lay themselves out by the room they are given, not the screen's.
		root: '@container/transfer w-full text-body text-ink',
		// In a narrow container the two lists stand one over the other, the moves between them in a
		// row: side by side, under 448px (512px at a finger's type), neither has room for its words.
		layout: [
			'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-3',
			'@max-md/transfer:grid-cols-1 touch:@max-lg/transfer:grid-cols-1'
		],
		// The keyboard's ring goes round the whole card while its list or a row in it has the focus:
		// the list scrolls, so a ring on it or on a row would be cut.
		panel: [
			'flex min-w-0 flex-col rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm transition-shadow duration-150 ease-out',
			'has-[[role=listbox]:focus-visible]:shadow-[var(--shadow-sm),var(--shadow-focus)]',
			'has-[[role=option][data-focus-visible]]:shadow-[var(--shadow-sm),var(--shadow-focus)]'
		],
		// No rule under it: the filled search already parts the head from the rows. The title
		// stands over the magnifier, and the count's chip sits as far from the card's side as
		// from its top, 8px, so it rests in the corner; a pill, as a round end follows any corner.
		header: 'flex h-8 shrink-0 items-center gap-2 px-2 pt-1',
		title: ['min-w-0 flex-1 truncate font-medium text-ink-muted', density.text.meta],
		// A chip, so the number holds the same room on both sides of it.
		count: [
			'grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-ink/5 px-1.5 text-ink-muted tabular-nums',
			density.text.caption,
			'h-[calc(var(--caption-leading,1rem)+0.25rem)] min-w-[calc(var(--caption-leading,1rem)+0.25rem)]'
		],
		// The autocomplete's search, filled. Its end holds the clear button, 2px in, as a search
		// field's does.
		search: [field.listSearch, 'pe-0.5'],
		searchIcon: ['pointer-events-none shrink-0 text-ink-subtle', density.icon.sm],
		input: [
			'h-full min-w-0 flex-1 truncate bg-transparent text-ink outline-hidden placeholder:text-ink-subtle',
			// The browser's own cross would stand beside ours.
			'appearance-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none'
		],
		// The search field's clear: gone while there is nothing to clear, its room kept so the
		// text does not move.
		clear: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
			'transition-ink hover:bg-hover hover:text-ink',
			fieldSize.addon.default
		],
		list: 'flex h-60 flex-col gap-0.5 overflow-y-auto rounded-b-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] outline-hidden',
		// The listbox's row: the check at its far end, grey under the pointer and on the focused
		// row while the list holds the focus.
		item: [
			density.row,
			density.text.row,
			optionCheck.row,
			'group/item relative shrink-0 cursor-default rounded-[var(--row-radius,0.5rem)]',
			'text-ink-muted transition-ink outline-hidden select-none',
			'hovered:bg-hover hovered:text-ink in-focus-within:data-focused:bg-hover in-focus-within:data-focused:text-ink',
			'data-selected:text-ink',
			'data-disabled:pointer-events-none data-disabled:opacity-45',
			'[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0'
		],
		check: 'invisible group-data-selected/item:visible',
		checkSlot: optionCheck.slot,
		label: optionCheck.label,
		empty: [
			'grid flex-1 place-items-center px-3 text-center text-ink-subtle',
			density.text.caption
		],
		moves: [
			'flex flex-col items-center justify-center gap-1.5',
			'@max-md/transfer:flex-row touch:@max-lg/transfer:flex-row'
		],
		// Stacked, the arrows point down to the second list and up to the first, in either direction.
		icon: [
			'rtl:-scale-x-100',
			'@max-md/transfer:rotate-90 @max-md/transfer:rtl:scale-x-100',
			'touch:@max-lg/transfer:rotate-90 touch:@max-lg/transfer:rtl:scale-x-100'
		]
	}
});
