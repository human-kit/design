import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * In a panel that holds a checkable row, the text of every other row (and of the group labels)
 * starts where the checkable rows' text does: past their indicator column. The panel is the
 * closest `role="menu"`; a submenu is portalled, thus each panel decides on its own rows.
 * The row's side room + the indicator's icon + the gap: 6 + 14 + 8 under a mouse.
 */
export const menuInset =
	'[[role=menu]:has([data-menu-indicator])_&]:pl-[calc(var(--row-px,0.375rem)+var(--icon-size-sm,0.875rem)+var(--row-gap,0.5rem))]';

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
			density.text.row,
			density.rowGap,
			density.rowRadius,
			density.rowPx,
			'relative flex shrink-0 cursor-default items-center text-ink-muted outline-hidden transition-ink select-none',
			'data-highlighted:bg-hover data-highlighted:text-ink',
			'data-disabled:pointer-events-none data-disabled:opacity-45',
			density.icons.sm,
			'[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-ink-subtle data-highlighted:[&_svg]:text-ink-muted'
		],
		// The column of the check: always there, empty when the row is off, so the text of the
		// rows starts at the same place whether one, all or none is on. Like a select's option, the
		// on row is neutral: full ink and a check, no brand colour.
		indicator: ['flex shrink-0 items-center justify-center', density.icon.sm],
		label: 'min-w-0 flex-1 truncate',
		// The keys that do the same, at the far end, quieter than the row.
		shortcut: ['ml-4 shrink-0 text-ink-subtle tabular-nums', density.text.caption]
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
