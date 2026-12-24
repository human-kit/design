import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

/** The box of an input, grown to hold paragraphs: the same ring, focus and states. */
export const textareaVariants = tv({
	base: [
		// No handle: the box grows with what is typed, so a handle would only fight it.
		'block w-full min-w-0 resize-none text-ink outline-hidden placeholder:text-ink-subtle',
		field.box.self
	],
	variants: {
		variant: field.looks.self,
		// A field's steps, but no height: the box grows with its lines.
		size: {
			sm: [fieldSize.face.sm, fieldSize.inline.sm, fieldSize.block.sm],
			default: [fieldSize.face.default, fieldSize.inline.default, fieldSize.block.default],
			lg: [fieldSize.face.lg, fieldSize.inline.lg, fieldSize.block.lg]
		}
	},
	compoundVariants: [
		{ variant: 'underline', class: 'px-0' },
		// Several lines, thus no pill: the corner of a one-line field, not half its own height.
		{ size: 'sm', class: 'rounded-[var(--stack-radius-sm,0.375rem)]' },
		{ size: ['default', 'lg'], class: 'rounded-[var(--stack-radius,0.5rem)]' }
	],
	defaultVariants: { variant: 'default', size: 'default' }
});

export type TextareaVariant = NonNullable<VariantProps<typeof textareaVariants>['variant']>;
export type TextareaSize = NonNullable<VariantProps<typeof textareaVariants>['size']>;
