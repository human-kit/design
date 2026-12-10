import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { optionCheck } from '@registry/lib/option-check';

/**
 * @deprecated The check of a checkable row sits at its far end now and pushes no text, so no row
 * needs an inset. Kept, empty, so an import of it still builds.
 */
export const menuInset = '';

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
		// The slot of the check, at the far end: always there on a checkable row, empty when the
		// row is off, so the shortcuts before it line up. Like a select's option, the on row is
		// neutral: full ink and a check, no brand colour.
		indicator: optionCheck.slot,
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
			false: {},
			true: { row: 'data-checked:text-ink' }
		}
	},
	defaultVariants: { intent: 'neutral', checkable: false }
});
