import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

/**
 * The input's box with a magnifier at its start and, once there is text, a cross at its end
 * that empties it. The cross takes no tab stop, since Escape does the same; the ring follows
 * the focus anywhere in the box.
 */
export const searchFieldVariants = tv({
	slots: {
		root: [
			'flex w-full min-w-0 items-center pe-0.5',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus'
		],
		icon: 'pointer-events-none shrink-0 text-ink-subtle',
		input: [
			'h-full min-w-0 flex-1 truncate bg-transparent ps-1.5 pe-1 text-ink outline-hidden placeholder:text-ink-subtle',
			// The browser's own cross would stand beside ours.
			'appearance-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default'
		],
		clear: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
			'transition-ink hovered:bg-hover hovered:text-ink data-pressed:bg-ink/8',
			// Gone while there is nothing to clear; its room stays, so the text does not move.
			'data-empty:invisible data-readonly:invisible data-disabled:pointer-events-none',
			'[&_svg]:pointer-events-none'
		]
	},
	variants: {
		variant: {
			default: { root: field.looks.within.default },
			filled: { root: field.looks.within.filled },
			outline: { root: field.looks.within.outline },
			ghost: { root: field.looks.within.ghost },
			underline: {
				root: [
					field.looks.within.underline,
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
				]
			}
		},
		size: {
			sm: {
				root: [fieldSize.box.sm, fieldSize.start.sm],
				icon: fieldSize.icon.sm,
				clear: fieldSize.addon.sm
			},
			default: {
				root: [fieldSize.box.default, fieldSize.start.default],
				icon: fieldSize.icon.default,
				clear: fieldSize.addon.default
			},
			lg: {
				root: [fieldSize.box.lg, fieldSize.start.lg],
				icon: fieldSize.icon.lg,
				clear: fieldSize.addon.lg
			}
		}
	},
	// The text of a line starts where the line does.
	compoundVariants: [{ variant: 'underline', class: { root: 'ps-0' } }],
	defaultVariants: { variant: 'filled', size: 'default' }
});

export type SearchFieldVariant = NonNullable<VariantProps<typeof searchFieldVariants>['variant']>;
export type SearchFieldSize = NonNullable<VariantProps<typeof searchFieldVariants>['size']>;
