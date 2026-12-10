/**
 * The check of a chosen row, shared by every list that marks its choice with one: the menu's
 * checkable rows, the select, the combobox, the listbox, the autocomplete and the transfer list.
 * It sits at the far end of the row, as in Slack's menus and the settings lists of iOS, so the
 * check never pushes the text: a chosen row, an unchosen one and a plain one all start their text
 * at the same edge. Its slot is there on every checkable row, empty while the row is off, so what
 * comes before it (a shortcut) lines up down the list. Neutral: full ink, the size of the row's
 * icons, centred on the row.
 *
 * Written out whole, as Tailwind finds a class only as it reads in the source.
 */
export const optionCheck = {
	/** A list row laid out as a grid: the text, then the check's slot. */
	row: 'grid grid-cols-[minmax(0,1fr)_var(--icon-size-sm,0.875rem)] items-center gap-[var(--row-gap,0.5rem)] px-[var(--row-px,0.375rem)]',
	/** The text of a grid row, before the slot. */
	label: 'col-start-1 row-start-1 min-w-0 truncate',
	/** The slot of the check, at the end of the row. Its icon is ink whatever the row's tone. */
	slot: 'col-start-2 row-start-1 flex size-[var(--icon-size-sm,0.875rem)] shrink-0 items-center justify-center self-center text-ink [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:text-ink!'
} as const;
