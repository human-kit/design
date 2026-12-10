import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * In a panel that holds a checkable row, the text of every other row (and of the group labels)
 * starts where the checkable rows' text does: past their indicator column. The panel is the
 * closest `role="menu"`; a submenu is portalled, thus each panel decides on its own rows.
 * 0.375rem of padding + 0.875rem of indicator + 0.5rem of gap.
 */
export const menuInset = '[[role=menu]:has([data-menu-indicator])_&]:pl-7';

/**
 * A row of a menu. It answers the pointer and the keyboard through `data-highlighted`, the
 * menu's own navigation, not `:hover`: the two move together, and only one row is lit. Quiet
 * at rest like a ghost button, up to ink when lit; its icon stays a step lighter, so the word
 * leads. Its corner is the panel's less the panel's padding, so the lit row nests in it.
 */
export const menuItemVariants = tv({
	slots: {
		row: [
			density.row,
			'relative flex shrink-0 cursor-default items-center gap-2 rounded-lg px-1.5 text-body text-ink-muted outline-hidden transition-ink select-none',
			'data-highlighted:bg-hover data-highlighted:text-ink',
			'data-disabled:pointer-events-none data-disabled:opacity-45',
			'[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-ink-subtle data-highlighted:[&_svg]:text-ink-muted'
		],
		// The column of the check: always there, empty when the row is off, so the text of the
		// rows starts at the same place whether one, all or none is on. Like a select's option, the
		// on row is neutral: full ink and a check, no brand colour.
		indicator: 'flex size-3.5 shrink-0 items-center justify-center',
		label: 'min-w-0 flex-1 truncate',
		// The keys that do the same, at the far end, quieter than the row.
		shortcut: 'ml-4 shrink-0 text-caption text-ink-subtle tabular-nums'
	},
	variants: {
		intent: {
			neutral: {},
			// A row that destroys or cannot be undone. Leaving (sign out) is not this.
			danger: {
				row: 'text-danger-ink data-highlighted:bg-hover data-highlighted:text-danger-ink [&_svg]:text-danger-ink data-highlighted:[&_svg]:text-danger-ink'
			}
		},
		checkable: {
			false: { row: menuInset },
			true: {
				row: 'data-checked:text-ink [&_[data-menu-indicator]_svg]:text-ink-muted data-highlighted:[&_[data-menu-indicator]_svg]:text-ink'
			}
		}
	},
	defaultVariants: { intent: 'neutral', checkable: false }
});
