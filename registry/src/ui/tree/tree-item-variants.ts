import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

export const treeItemVariants = tv({
	slots: {
		// The select's row, nested: quiet at rest, up to ink under the pointer, on the focused row
		// while the tree holds the focus, and on the chosen one. The primitive sets the start
		// padding for the level, so the first part carries the row's own 4px.
		row: [
			density.row,
			'group/item relative flex shrink-0 cursor-default items-center gap-1 rounded-lg pe-1.5',
			'text-body text-ink-muted transition-ink outline-hidden select-none',
			'hovered:bg-hover hovered:text-ink in-data-focus-within:data-focused:bg-hover in-data-focus-within:data-focused:text-ink',
			// With several, the box says which are chosen; the grey would only repeat it.
			'data-selected:text-ink data-[selection-mode=single]:data-selected:bg-hover data-focus-visible:shadow-focus',
			'data-disabled:pointer-events-none data-disabled:opacity-45'
		],
		// The chevron, and on a row with nothing under it an empty slot as wide, so labels line up.
		trigger: [
			'hit-area relative ms-1 grid size-4 shrink-0 cursor-pointer place-items-center rounded-sm text-ink-subtle outline-hidden',
			'hover:text-ink'
		],
		chevron:
			'size-3.5 transition-transform duration-150 ease-out group-data-expanded/item:rotate-90 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-data-expanded/item:rotate-90',
		spacer: 'ms-1 size-4 shrink-0',
		checkbox: 'me-0.5',
		icon: 'flex shrink-0 items-center text-ink-subtle [&_svg]:size-3.5 group-data-selected/item:text-ink-muted',
		label: 'min-w-0 truncate'
	}
});
