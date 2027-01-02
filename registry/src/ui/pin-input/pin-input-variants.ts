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
			'rounded-[var(--control-radius,0.5rem)] corner-control text-center text-ink tabular-nums caret-transparent outline-hidden placeholder:text-ink-subtle',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus data-readonly:cursor-default'
		],
		// A short dash between two runs of cells, as a code is read aloud: "482 – 913".
		separator: 'h-px w-2 shrink-0 bg-ink-subtle'
	},
	variants: {
		variant: {
			default: { cell: field.looks.within.default },
			filled: { cell: field.looks.within.filled },
			outline: { cell: field.looks.within.outline },
			ghost: { cell: field.looks.within.ghost },
			underline: {
				cell: [
					field.looks.within.underline,
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
				]
			}
		},
		// On touch a cell is as tall as the field of its size, 32, 40 and 44px, and its digits never
		// under 16px, where iOS zooms the page into the cell.
		size: {
			sm: { cell: 'h-7 w-6.5 text-body font-medium touch:h-8 touch:w-7.5 touch:text-heading' },
			default: { cell: 'h-9 w-8 text-heading font-medium touch:h-10 touch:w-9' },
			lg: { root: 'gap-2', cell: 'h-11 w-10 text-title font-medium' }
		}
	},
	defaultVariants: { variant: 'filled', size: 'default' }
});

export type PinInputVariant = NonNullable<VariantProps<typeof pinInputVariants>['variant']>;
export type PinInputSize = NonNullable<VariantProps<typeof pinInputVariants>['size']>;
