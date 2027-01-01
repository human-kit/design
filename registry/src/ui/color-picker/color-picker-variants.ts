import { field as fieldRecipe, fieldSize } from '@registry/lib/field-recipe';
import { cn, tv, type VariantProps } from '@registry/lib/utils';

/** A checkerboard under a colour with an alpha, so a see-through colour reads as one. */
const checker =
	'bg-[conic-gradient(var(--color-ink)/0.08_25%,transparent_0_50%,var(--color-ink)/0.08_0_75%,transparent_0)] bg-size-[8px_8px]';

/** A white pill on a strip: it has no colour of its own, so the strip shows on both sides. */
const pill = [
	'h-4 w-2 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.3)]',
	'transition-[scale,box-shadow] duration-150 ease-out motion-reduce:transition-none data-dragging:scale-110',
	'data-focus-visible:shadow-focus'
];

/**
 * One colour, in a card: a square of saturation and brightness across its whole top, a hue
 * strip and, with `alpha`, an alpha strip under it, then the hex field with the colour at its
 * start. Every thumb is a native slider underneath, so the arrows, Page Up and Down, Home and
 * End work on each.
 */
export const colorPickerVariants = tv({
	slots: {
		// Its own width, never wider than the screen: under a large text size 15.5rem is.
		root: 'flex w-[min(--spacing(62),calc(100vw-2rem))] max-w-full flex-col gap-1 text-body text-ink data-disabled:opacity-45',
		card: 'flex flex-col overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm',
		// The square, edge to edge: the card's corners round it. White to the hue across, black
		// up from the foot.
		area: [
			'forced-colors:forced-color-adjust-none',
			'h-36 w-full shrink-0 cursor-crosshair',
			'bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,var(--color-picker-hue-color))]',
			'rtl:bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_left,#fff,var(--color-picker-hue-color))]',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default'
		],
		// A white ring around the colour it stands on, with a hairline so it shows on white too.
		areaThumb: [
			'size-3.5 rounded-full bg-(--color-picker-value) ring-2 ring-white shadow-[0_0_0_3px_rgb(0_0_0/0.12),0_1px_3px_rgb(0_0_0/0.3)]',
			'transition-[scale,box-shadow] duration-150 ease-out motion-reduce:transition-none data-dragging:scale-110',
			// The kit's focus, outside the white ring: 1px of the ring colour, then the halo.
			'data-focus-visible:shadow-[0_0_0_3px_var(--ring),0_0_0_6px_color-mix(in_oklch,var(--ring)_18%,transparent)]'
		],
		body: 'flex flex-col gap-2.5 p-3',
		// A 12px strip. The pills stop 4px short of each end, half their width, so one at either
		// end stays on the strip; the paint runs on under them, on a layer 4px wider each side.
		strip: [
			'forced-colors:forced-color-adjust-none',
			'relative mx-1 h-3 cursor-pointer data-disabled:cursor-not-allowed data-readonly:cursor-default',
			"before:absolute before:inset-y-0 before:-inset-x-1 before:rounded-full before:content-['']",
			'before:bg-(image:--strip) before:bg-size-(--strip-size) before:inset-ring before:inset-ring-ink/10'
		],
		hue: [
			'[--strip:linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]',
			'rtl:[--strip:linear-gradient(to_left,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]'
		],
		alpha: [
			'[--strip:linear-gradient(to_right,var(--color-picker-slider-start),var(--color-picker-slider-end)),conic-gradient(var(--color-ink)/0.08_25%,transparent_0_50%,var(--color-ink)/0.08_0_75%,transparent_0)]',
			'rtl:[--strip:linear-gradient(to_left,var(--color-picker-slider-start),var(--color-picker-slider-end)),conic-gradient(var(--color-ink)/0.08_25%,transparent_0_50%,var(--color-ink)/0.08_0_75%,transparent_0)]',
			'[--strip-size:100%_100%,8px_8px]'
		],
		stripThumb: pill,
		row: 'flex items-center gap-1',
		// The field holds the colour at its start, so what is typed and what it makes sit
		// together. A label, so a press on the colour lands in the input.
		// It is a label around the input, so its state is read as a box that holds the control.
		field: [
			// `min-w-0`: at a touch device's 16px the input's own width is wider than the card.
			'flex min-w-0 flex-1 items-center gap-1.5',
			fieldRecipe.box.within,
			fieldSize.box.sm,
			'ps-1 pe-1.5',
			'in-data-invalid:shadow-invalid in-data-invalid:focus-within:shadow-invalid-focus'
		],
		preview: cn(
			'relative size-4 shrink-0 overflow-hidden rounded-[calc(var(--control-radius-sm,0.375rem)-0.25rem*var(--corner-scale,1))] inset-ring inset-ring-ink/10',
			checker
		),
		previewFill:
			'absolute inset-0 bg-(--color-picker-swatch-color) forced-colors:forced-color-adjust-none',
		hex: 'h-full min-w-0 flex-1 bg-transparent font-mono text-ink uppercase outline-hidden',
		percent: 'shrink-0 text-ink-subtle tabular-nums',
		swatches: 'flex flex-wrap gap-1.5',
		swatch: [
			'forced-colors:forced-color-adjust-none forced-colors:data-selected:outline-2 forced-colors:data-selected:outline-offset-2 forced-colors:data-selected:outline-[CanvasText] forced-colors:data-selected:outline-solid',
			'size-5 cursor-pointer rounded-full bg-(--color-picker-swatch-color) inset-ring inset-ring-ink/10 outline-hidden',
			'transition-shadow duration-150 ease-out',
			// The chosen one wears a ring, a gap of the card between.
			'data-selected:shadow-[0_0_0_2px_var(--picker-ground,var(--color-surface)),0_0_0_3.5px_var(--color-ink)]',
			'data-focus-visible:shadow-[0_0_0_2px_var(--picker-ground,var(--color-surface)),0_0_0_3px_var(--ring),0_0_0_6px_color-mix(in_oklch,var(--ring)_18%,transparent)]',
			'data-disabled:cursor-not-allowed in-data-readonly:cursor-default'
		]
	},
	variants: {
		variant: {
			// On a card of its own, for a picker standing on the page.
			outline: {},
			// On a soft grey with no edge, as a filled field: lighter than a card.
			filled: {
				// The gap around a chosen swatch is the card's own grey.
				card: 'bg-ink/4 shadow-none [--picker-ground:color-mix(in_oklch,var(--ink)_4%,var(--surface))]'
			},
			// No card, for a picker inside a popover or a panel that already has a box: the
			// square takes the corner of a field, and the rest sits on the surface.
			ghost: {
				card: 'overflow-visible rounded-none bg-transparent shadow-none',
				area: 'rounded-lg',
				body: 'px-0 pb-0'
			}
		},
		/** The look of the field the colour is typed in, as any field of the kit. */
		fieldVariant: {
			default: { field: fieldRecipe.looks.within.default },
			filled: { field: fieldRecipe.looks.within.filled },
			outline: { field: fieldRecipe.looks.within.outline },
			ghost: { field: fieldRecipe.looks.within.ghost },
			underline: {
				field: [
					fieldRecipe.looks.within.underline,
					'ps-0 in-data-invalid:border-danger-solid in-data-invalid:shadow-none'
				]
			}
		}
	},
	defaultVariants: { variant: 'outline', fieldVariant: 'filled' }
});

export type ColorPickerVariant = NonNullable<VariantProps<typeof colorPickerVariants>['variant']>;
export type ColorPickerFieldVariant = NonNullable<
	VariantProps<typeof colorPickerVariants>['fieldVariant']
>;
