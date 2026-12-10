import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

/** The kit's field: the family's box, looks and sizes, on the native input. */
export const inputVariants = tv({
	base: [
		'w-full min-w-0 truncate text-ink outline-hidden placeholder:text-ink-subtle',
		field.box.self
	],
	variants: {
		variant: field.looks.self,
		size: {
			sm: [fieldSize.box.sm, fieldSize.inline.sm],
			default: [fieldSize.box.default, fieldSize.inline.default],
			lg: [fieldSize.box.lg, fieldSize.inline.lg]
		}
	},
	// The text of a line starts where the line does.
	compoundVariants: [{ variant: 'underline', class: 'px-0' }],
	defaultVariants: {
		variant: 'default',
		size: 'default'
	}
});

export type InputVariant = NonNullable<VariantProps<typeof inputVariants>['variant']>;
export type InputSize = NonNullable<VariantProps<typeof inputVariants>['size']>;
