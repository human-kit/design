import { tv, type VariantProps } from '@registry/lib/utils';
import { fieldSize } from '@registry/lib/field-recipe';
import { chipFieldVariants } from '@registry/lib/chip-field';

/** The chip field, with what only a field of free tags has: its states, its clear, its message. */
export const tagsInputVariants = tv({
	extend: chipFieldVariants,
	slots: {
		root: 'flex w-full min-w-0 flex-col',
		control: 'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus',
		edit: 'min-w-[2ch] field-sizing-content max-w-full bg-transparent text-ink outline-hidden',
		clear: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
			'transition-[color,background-color,scale,opacity,visibility] duration-150 hovered:bg-hover hovered:text-ink data-pressed:bg-ink/8 motion-safe:active:scale-90',
			// Gone while there is nothing to clear; its room stays, so the chips do not move.
			'data-disabled:pointer-events-none data-disabled:invisible data-disabled:scale-50 data-disabled:opacity-0 [&_svg]:pointer-events-none'
		],
		message: 'mt-1 text-small text-danger-ink'
	},
	variants: {
		variant: {
			default: {},
			filled: {},
			outline: {},
			ghost: {},
			underline: {
				control:
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
			}
		},
		size: {
			sm: { clear: fieldSize.addon.sm },
			default: { clear: fieldSize.addon.default },
			lg: { clear: fieldSize.addon.lg }
		}
	},
	defaultVariants: { variant: 'filled', size: 'default' }
});

export type TagsInputVariant = NonNullable<VariantProps<typeof tagsInputVariants>['variant']>;
export type TagsInputSize = NonNullable<VariantProps<typeof tagsInputVariants>['size']>;
