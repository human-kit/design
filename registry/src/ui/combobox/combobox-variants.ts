import { overlayMotion } from '@registry/lib/overlay-motion';
import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

// The root takes no attribute of its own, thus the error is read off the input.
const refused =
	'has-aria-invalid:shadow-invalid has-aria-invalid:focus-within:shadow-invalid-focus';
const refusedLine =
	'has-aria-invalid:border-danger-solid has-aria-invalid:shadow-none has-aria-invalid:focus-within:shadow-invalid-focus-line';

/**
 * The input's box with a button at its end that opens the list and, once there is something
 * to clear, a cross before it. The text filters the list; the list opens under the box at its
 * width. Neither button takes a tab stop: the arrow keys open the list and Escape clears it.
 */
export const comboboxVariants = tv({
	slots: {
		root: ['flex w-full min-w-0 items-center pe-0.5', field.box.within, refused],
		// Over the chip field's box, which the combobox of several values takes instead of the root's.
		chips: refused,
		input: [
			'h-full min-w-0 flex-1 truncate bg-transparent pe-1 text-ink outline-hidden placeholder:text-ink-subtle',
			'disabled:cursor-not-allowed read-only:cursor-default'
		],
		button: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
			'transition-ink hovered:bg-hover hovered:text-ink data-pressed:text-ink',
			'[&_svg]:pointer-events-none'
		],
		// Gone while there is nothing to clear; its room stays, so the text does not move.
		// The clear and the toggle stand as one pair: their squares overlap in the empty room around
		// the glyphs. Each one's target reaches out on its own side, to 24px for a mouse and 40 for a
		// finger, and the clear keeps room for its reach, so a press beside a chip never clears.
		clear:
			'data-disabled:invisible relative ms-2 after:absolute after:-inset-y-0.5 after:-start-2 after:end-0 touch:ms-4 touch:after:-start-4',
		toggle:
			'relative -ms-2 after:absolute after:-inset-y-0.5 after:start-0 after:-end-0.5 touch:-ms-3.5 touch:after:-end-1',
		chevron: 'transition-transform duration-150 motion-reduce:transition-none',
		// The panel grows from the edge that faces the box, on the kit's overlay motion.
		popover: [
			'z-50 w-(--trigger-width) min-w-32 overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay glass text-body text-ink shadow-lg outline-hidden',
			overlayMotion.panel,
			'origin-(--transform-origin)'
		],
		list: [
			'flex max-h-60 flex-col gap-0.5 overflow-y-auto p-[var(--panel-pad,0.25rem)] outline-hidden',
			// The rows thin out at an edge the list goes on past; a row brought into view lands clear.
			'data-overflows:scroll-fade-y scroll-py-6',
			// What shows when the text matches nothing: a quiet line where the rows would be.
			'[&_[data-empty-placeholder]]:flex [&_[data-empty-placeholder]]:h-(--row-height,1.5rem) [&_[data-empty-placeholder]]:items-center',
			'[&_[data-empty-placeholder]]:px-[var(--row-px,0.375rem)] [&_[data-empty-placeholder]]:text-ink-subtle',
			'[&_[data-empty-placeholder]]:text-[length:var(--row-text,0.8125rem)]'
		]
	},
	variants: {
		variant: {
			default: { root: field.looks.within.default },
			filled: { root: field.looks.within.filled },
			outline: { root: field.looks.within.outline },
			ghost: { root: field.looks.within.ghost },
			underline: {
				root: [field.looks.within.underline, refusedLine],
				chips: refusedLine
			}
		},
		size: {
			sm: { root: [fieldSize.box.sm, fieldSize.start.sm], button: fieldSize.addon.sm },
			default: {
				root: [fieldSize.box.default, fieldSize.start.default],
				button: fieldSize.addon.default
			},
			lg: { root: [fieldSize.box.lg, fieldSize.start.lg], button: fieldSize.addon.lg }
		}
	},
	// The text of a line starts where the line does.
	compoundVariants: [{ variant: 'underline', class: { root: 'ps-0' } }],
	defaultVariants: { variant: 'filled', size: 'default' }
});

export type ComboboxVariant = NonNullable<VariantProps<typeof comboboxVariants>['variant']>;
export type ComboboxSize = NonNullable<VariantProps<typeof comboboxVariants>['size']>;
