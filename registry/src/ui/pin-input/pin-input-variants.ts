import { tv, type VariantProps } from '@registry/lib/utils';
import { field } from '@registry/lib/field-recipe';

/**
 * One box per character, each the input's own box, the character centred in it at a size read
 * at a glance. The cell the next character goes to takes the focus ring.
 */
export const pinInputVariants = tv({
	slots: {
		root: 'flex w-fit items-center gap-1.5',
		cell: [
			'rounded-[var(--control-radius,0.5rem)] text-center text-ink tabular-nums caret-transparent outline-hidden placeholder:text-ink-subtle',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus data-readonly:cursor-default',
			// One size for a finger, whatever the size: a 36px cell, as tall as a row of a list, and
			// 16px digits, under which iOS zooms the page into the cell.
			'touch:h-9 touch:w-8 touch:text-heading'
		],
		// A short dash between two runs of cells, as a code is read aloud: "482 – 913".
		separator: 'h-px w-2 shrink-0 bg-ink-subtle'
	},
	variants: {
		variant: {
			default: { cell: field.looks.within.default },
			filled: { cell: field.looks.within.filled },
			ghost: { cell: field.looks.within.ghost },
			underline: {
				cell: [
					field.looks.within.underline,
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
				]
			}
		},
		size: {
			sm: { cell: 'h-7 w-6.5 text-body font-medium' },
			default: { cell: 'h-9 w-8 text-heading font-medium' },
			lg: { root: 'gap-2', cell: 'h-11 w-10 text-title font-medium' }
		}
	},
	defaultVariants: { variant: 'default', size: 'default' }
});

export type PinInputVariant = NonNullable<VariantProps<typeof pinInputVariants>['variant']>;
export type PinInputSize = NonNullable<VariantProps<typeof pinInputVariants>['size']>;
