import { overlayMotion } from '@registry/lib/overlay-motion';
import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';

/**
 * The date picker's box holding two dates, the start and the end, with a dash between them
 * and the button that opens the months at its end. The part being typed takes the primary
 * fill, as selected text does. The months are the calendar's, two of them side by side, so a
 * stretch that crosses a month is picked in one view.
 */
export const dateRangePickerVariants = tv({
	slots: {
		root: [
			// On a touch device the dates take a field's 16px and need some 290px: a box set
			// narrower grows to hold them, rather than leave its button outside it.
			'flex w-full min-w-0 items-center gap-1 pe-0.5 text-ink touch:min-w-fit',
			// Under 360px of screen there is no such room: the end date takes a second line, with the
			// button after it. A large text size brings the same layout to any phone.
			'touch:max-[22.5rem]:h-auto touch:max-[22.5rem]:min-w-0 touch:max-[22.5rem]:max-w-[calc(100vw-2rem)] touch:max-[22.5rem]:flex-wrap touch:max-[22.5rem]:gap-y-0',
			field.box.segments,
			// Either date spells no date, or a `Field` marks the range invalid: each input shows
			// it in `data-invalid`.
			'has-[[data-date-range-picker-input][data-invalid]]:shadow-invalid has-[[data-date-range-picker-input][data-invalid]]:data-focus-within:shadow-invalid-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			'data-readonly:bg-ink/3'
		],
		input: 'flex h-full shrink-0 items-center tabular-nums outline-hidden touch:max-[22.5rem]:h-9',
		/** The first date when the two stack: a line of its own, which the dash ends. */
		start:
			"touch:max-[22.5rem]:basis-full touch:max-[22.5rem]:after:ps-2 touch:max-[22.5rem]:after:text-ink-subtle touch:max-[22.5rem]:after:content-['–']",
		dash: 'shrink-0 px-1 text-ink-subtle select-none touch:max-[22.5rem]:hidden',
		segment: field.segment,
		trigger: [
			'ms-auto grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
			'transition-ink hovered:bg-hover hovered:text-ink data-pressed:text-ink',
			'data-focus-visible:shadow-focus disabled:cursor-not-allowed',
			'[&_svg]:pointer-events-none'
		],
		// The panel grows from the corner that faces the box. On a phone it shows one month; two
		// asked for there stack, taller than the room on either side of the box, thus it scrolls.
		// The heading and the arrows are wider than a month's days there: the days fill the panel.
		popover: [
			'z-50 overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay glass text-body p-[calc(var(--panel-pad,0.25rem)+2px)] text-ink shadow-lg outline-hidden touch:max-sm:overflow-y-auto touch:max-sm:[&_table]:w-full',
			overlayMotion.panel,
			'data-[placement=bottom-start]:origin-top-left data-[placement=bottom-end]:origin-top-right',
			'data-[placement=top-start]:origin-bottom-left data-[placement=top-end]:origin-bottom-right',
			'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom'
		]
	},
	variants: {
		variant: {
			default: { root: field.looks.segments.default },
			filled: { root: field.looks.segments.filled },
			ghost: { root: field.looks.segments.ghost },
			underline: {
				root: [
					field.looks.segments.underline,
					[
						'has-[[data-date-range-picker-input][data-invalid]]:border-danger-solid has-[[data-date-range-picker-input][data-invalid]]:shadow-none',
						'has-[[data-date-range-picker-input][data-invalid]]:data-focus-within:shadow-invalid-focus-line'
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

export type DateRangePickerVariant = NonNullable<
	VariantProps<typeof dateRangePickerVariants>['variant']
>;
export type DateRangePickerSize = NonNullable<VariantProps<typeof dateRangePickerVariants>['size']>;
