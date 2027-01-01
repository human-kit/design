/**
 * The search at the head of a panel in the middle of the screen: one for the command palette and
 * the pickers' dialogs and sheets. No box and no ring, since it is the panel's one field and has
 * the focus all along. No line under it either: the list fades as it scrolls.
 */
export const searchHead = {
	row: 'flex h-13 shrink-0 cursor-text items-center gap-2.5 px-4',
	icon: 'text-ink-muted size-4 shrink-0',
	input:
		'text-heading text-ink placeholder:text-ink-subtle h-full min-w-0 flex-1 bg-transparent outline-hidden'
};
