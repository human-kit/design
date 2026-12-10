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
			field.box.segments,
			// Either date spells no date, or a `Field` marks the range invalid: each input shows
			// it in `data-invalid`.
			'has-[[data-date-range-picker-input][data-invalid]]:shadow-invalid has-[[data-date-range-picker-input][data-invalid]]:data-focus-within:shadow-invalid-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			'data-readonly:bg-ink/3'
		],
		input: 'flex h-full shrink-0 items-center tabular-nums outline-hidden',
		dash: 'shrink-0 px-1 text-ink-subtle select-none',
		segment: [
			'rounded-[3px] px-0.5 outline-hidden',
			'data-placeholder:text-ink-subtle data-[type=literal]:px-0 data-[type=literal]:text-ink-subtle',
			'data-focused:bg-primary data-focused:text-on-primary data-placeholder:data-focused:text-on-primary'
		],
		trigger: [
			'ms-auto grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
			'transition-ink hovered:bg-hover hovered:text-ink data-pressed:text-ink',
			'data-focus-visible:shadow-focus disabled:cursor-not-allowed',
			'[&_svg]:pointer-events-none'
		],
		// The panel grows from the corner that faces the box. On a phone its two months stack,
		// taller than the room on either side of the box, thus there it scrolls.
		popover: [
			'z-50 overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay text-body p-[calc(var(--panel-pad,0.25rem)+2px)] text-ink shadow-lg outline-hidden touch:max-sm:overflow-y-auto',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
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
