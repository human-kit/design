import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

/**
 * The box of the input and its minus and plus, laid out one of two ways:
 *
 * - `start`: the minus and the plus together at the start and the number at the end, so a column
 *   of them lines up by its units and the buttons stay put while it grows. The buttons sit 2px
 *   inside the box, square, quiet until the pointer is on them.
 * - `split`: the minus at the start, the number in the middle and the plus at the end, as a
 *   quantity is picked in a cart. Each button is a square as tall as the box, flush with its
 *   edge, so the number is centred on the box; its fill is drawn 2px inside it, on a part of its
 *   own, its corner the box's less those 2px.
 *
 * The buttons take no tab stop, since the arrow keys step the number. The ring follows the focus
 * anywhere in the box.
 */
export const numberFieldVariants = tv({
	slots: {
		group: [
			'flex w-full min-w-0 items-center',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus'
		],
		input: [
			'h-full min-w-0 flex-1 bg-transparent text-ink tabular-nums outline-hidden placeholder:text-ink-subtle',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default'
		],
		stepper: [
			'shrink-0 cursor-pointer text-ink-muted outline-hidden transition-ink hovered:text-ink',
			'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:text-ink-subtle',
			'data-readonly:hidden [&_svg]:pointer-events-none'
		],
		// The fill of a split stepper. A press sinks it, as it does a field's other buttons: a
		// button inside a box does not shrink.
		fill: [
			'grid size-full place-items-center transition-[background-color] duration-150 ease-out',
			'[@media(hover:hover)]:group-data-hovered/stepper:bg-hover group-data-pressed/stepper:bg-ink/8',
			'group-data-disabled/stepper:bg-transparent'
		]
	},
	variants: {
		variant: {
			default: { group: field.looks.within.default },
			filled: { group: field.looks.within.filled },
			outline: { group: field.looks.within.outline },
			ghost: { group: field.looks.within.ghost },
			underline: {
				group: [
					field.looks.within.underline,
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
				]
			}
		},
		size: {
			sm: { group: fieldSize.box.sm },
			default: { group: fieldSize.box.default },
			lg: { group: fieldSize.box.lg }
		},
		layout: {
			start: {
				group: 'gap-px ps-0.5 touch:gap-1',
				input: 'ps-1.5 text-end',
				stepper: [
					'grid place-items-center hovered:bg-hover data-pressed:bg-ink/8',
					'data-disabled:bg-transparent'
				]
			},
			// The number is centred between two buttons of the same width, thus on the box.
			split: {
				input: 'px-1 text-center',
				stepper: 'group/stepper grid aspect-square h-full place-items-stretch p-0.5'
			}
		}
	},
	compoundVariants: [
		{
			layout: 'start',
			size: 'sm',
			class: { input: fieldSize.end.sm, stepper: fieldSize.addon.sm }
		},
		{
			layout: 'start',
			size: 'default',
			class: { input: fieldSize.end.default, stepper: fieldSize.addon.default }
		},
		{
			layout: 'start',
			size: 'lg',
			class: { input: fieldSize.end.lg, stepper: fieldSize.addon.lg }
		},
		{ layout: 'split', size: 'sm', class: { fill: fieldSize.addonFace.sm } },
		{ layout: 'split', size: 'default', class: { fill: fieldSize.addonFace.default } },
		{ layout: 'split', size: 'lg', class: { fill: fieldSize.addonFace.lg } },
		// A line has no box to sit inside: the buttons start where it does, and the number of a line
		// ends where the line does.
		{ layout: 'start', variant: 'underline', class: { group: 'ps-0', input: 'pe-0' } }
	],
	defaultVariants: { variant: 'filled', size: 'default', layout: 'start' }
});

export type NumberFieldVariant = NonNullable<VariantProps<typeof numberFieldVariants>['variant']>;
export type NumberFieldSize = NonNullable<VariantProps<typeof numberFieldVariants>['size']>;
export type NumberFieldLayout = NonNullable<VariantProps<typeof numberFieldVariants>['layout']>;
