import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';
import { density } from '@registry/lib/density';

/*
 * The root of the time picker sets no state of its own: the parts group, its direct child,
 * holds focus, error, disabled and read-only. The box reads them through `has-[>…]`.
 */

/**
 * The date picker's twin: the same box with the hours and the minutes as parts to type, and a
 * button at its end that opens the wheels. A band behind the wheels marks the chosen row; the
 * wheels fade at the top and the bottom, so what is past the band reads as more of the wheel.
 */
export const timePickerVariants = tv({
	slots: {
		root: [
			'flex w-full min-w-0 items-center gap-1 pe-0.5 text-ink',
			field.box.group,
			'has-[>[role=group][data-invalid]]:shadow-invalid',
			'has-[>[role=group][data-invalid][data-focus-within]]:shadow-invalid-focus'
		],
		input: 'flex h-full min-w-0 flex-1 items-center tabular-nums outline-hidden',
		segment: [
			'rounded-[3px] px-0.5 outline-hidden',
			'data-placeholder:text-ink-subtle data-[type=literal]:px-0 data-[type=literal]:text-ink-subtle',
			'data-focused:bg-primary data-focused:text-on-primary data-placeholder:data-focused:text-on-primary'
		],
		trigger: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
			'transition-ink hovered:bg-hover hovered:text-ink data-pressed:text-ink',
			'data-focus-visible:shadow-focus disabled:cursor-not-allowed',
			'[&_svg]:pointer-events-none'
		],
		// The panel grows from the corner that faces the box.
		popover: [
			'z-50 overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay text-body p-[var(--panel-pad,0.25rem)] text-ink shadow-lg outline-hidden',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
			'data-[placement=bottom-start]:origin-top-left data-[placement=bottom-end]:origin-top-right',
			'data-[placement=top-start]:origin-bottom-left data-[placement=top-end]:origin-bottom-right',
			'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom'
		],
		wheels: 'relative',
		// Behind the wheels and not inside them: the columns scroll, and a marker inside one
		// would go away with the scroll.
		band: [
			density.row,
			'pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-[var(--row-radius,0.5rem)] bg-hover'
		],
		clock:
			'relative flex items-center mask-[linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]',
		separator: 'text-ink-subtle',
		// Seven rows of the kit's 24px, the chosen one in the middle and three on each side; five of
		// its 40px on a touch device.
		column: [
			density.wheel,
			'w-10 overflow-y-auto rounded-lg outline-hidden touch:w-11',
			'[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
		],
		// No fill on the chosen row: the band already marks it. Ink and weight lift it.
		item: [
			density.row,
			density.text.row,
			'flex cursor-default items-center justify-center text-ink-subtle tabular-nums transition-ink',
			'hover:text-ink data-selected:font-medium data-selected:text-ink',
			// The keyboard focus of a column: the kit's focus drawn inward on the chosen row, as one
			// outside it would be cut by the scroll.
			'rounded-[var(--row-radius,0.5rem)] in-data-focus-visible:data-selected:shadow-focus-inset',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45'
		]
	},
	variants: {
		variant: {
			default: { root: field.looks.group.default },
			filled: { root: field.looks.group.filled },
			ghost: { root: field.looks.group.ghost },
			underline: {
				root: [
					field.looks.group.underline,
					[
						'has-[>[role=group][data-invalid]]:border-danger-solid has-[>[role=group][data-invalid]]:shadow-none',
						'has-[>[role=group][data-invalid][data-focus-within]]:shadow-invalid-focus-line'
					]
				]
			}
		},
		size: {
			sm: { root: [fieldSize.box.sm, fieldSize.segmentStart.sm], trigger: fieldSize.addon.sm },
			default: {
				root: [fieldSize.box.default, fieldSize.segmentStart.default],
				trigger: fieldSize.addon.default
			},
			lg: { root: [fieldSize.box.lg, fieldSize.segmentStart.lg], trigger: fieldSize.addon.lg }
		}
	},
	// The date of a line starts where the line does.
	compoundVariants: [{ variant: 'underline', class: { root: 'ps-0' } }],
	defaultVariants: { variant: 'default', size: 'default' }
});

export type TimePickerVariant = NonNullable<VariantProps<typeof timePickerVariants>['variant']>;
export type TimePickerSize = NonNullable<VariantProps<typeof timePickerVariants>['size']>;
