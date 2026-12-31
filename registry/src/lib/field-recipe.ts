/**
 * The field family's look, shared by every part built on a text box: the input, the textarea, the
 * select's trigger, the combobox, the search, number, date and time fields and the pin input. A
 * change to a size or a variant is made here once and every one of them follows.
 *
 * Each value is written out whole, with its states: Tailwind finds a class only as it reads in the
 * source, so a state cannot be pieced together at run time. A part shows its state on a different
 * element depending on how it is built, thus each look comes once per way of reading it:
 *
 * - `self`: the box is the control itself (input, textarea), which says `data-hovered` and
 *   `data-focused`.
 * - `within`: the box holds the control (combobox, search, number field, pin cell): `:hover` and
 *   `:focus-within`.
 * - `segments`: a date field, whose primitive says its focus in `data-focus-within`.
 * - `group`: the time picker, whose state sits on the group of segments inside the box.
 *
 * The error is wired by each part, as each reads it off a different element; `self` alone carries
 * it here, since every part of that kind says it in `data-invalid` on the box.
 */

import { density } from '@registry/lib/density';

/** Joins the lines of one value: kept apart in the source only to be read. */
const lines = (...classes: string[]) => classes.join(' ');

/** The box at rest and its focus, its disabled and its read-only state. */
const box = {
	self: lines(
		'shadow-field transition-[box-shadow,opacity] duration-150 ease-out',
		'data-focused:shadow-focus data-invalid:shadow-invalid data-invalid:data-focused:shadow-invalid-focus',
		'data-disabled:cursor-not-allowed data-disabled:opacity-45',
		// A value that cannot be changed keeps its box, filled grey and with no hover, so it reads as
		// a field that is shown, not one to type in.
		'data-readonly:cursor-default data-readonly:bg-ink/3'
	),
	within: lines(
		'shadow-field transition-[box-shadow,opacity] duration-150 ease-out',
		'focus-within:shadow-focus',
		'data-disabled:cursor-not-allowed data-disabled:opacity-45',
		'data-readonly:bg-ink/3'
	),
	segments: lines(
		'shadow-field transition-[box-shadow,opacity] duration-150 ease-out',
		'data-focus-within:shadow-focus',
		'data-disabled:cursor-not-allowed data-disabled:opacity-45',
		'data-readonly:bg-ink/3'
	),
	group: lines(
		'shadow-field transition-[box-shadow,opacity] duration-150 ease-out',
		'has-[>[role=group][data-focus-within]]:shadow-focus',
		'has-[>[role=group][data-disabled]]:cursor-not-allowed has-[>[role=group][data-disabled]]:opacity-45',
		'has-[>[role=group][data-readonly]]:bg-ink/3'
	)
} as const;

/**
 * The filled look's edge on touch: a 1px ring in its own grey (`shadow-filled`), so a filled field
 * measures what a button with an edge does and the two line up. The edge steps aside for the focus
 * and the error rings. Only the filled look takes it: every look keeps its own face on touch, the
 * default one its white box and its ring.
 */
const filledEdge = {
	self: 'touch:not-data-focused:not-data-invalid:shadow-filled',
	within: 'touch:not-focus-within:not-data-invalid:shadow-filled',
	segments: 'touch:not-data-focus-within:not-data-invalid:shadow-filled',
	group: 'touch:not-has-[>[role=group][data-focus-within]]:shadow-filled'
} as const;

/**
 * The four looks. None answers the pointer while disabled: a toolbar that is off marks the
 * control alone, and its events still arrive.
 *
 * - `default`: the white box, the field on a page and on a card alike. Its ring darkens under the
 *   pointer, as a button's edge does. On touch too: a field shows the look its `variant` asks for.
 * - `filled`: a soft grey with no edge, a shade deeper under the pointer, the ring on focus. For a
 *   form that should read lighter than a stack of boxes, or a field in a dense panel.
 * - `ghost`: no box until it is used, grey under the pointer, the ring on focus. For a value edited
 *   in place, in a row that would jump if a box came and went around it.
 * - `underline`: no box, one line under the value that says its state. Its square corner is
 *   marked important: each part adds its size after its look, and the size's corner would win. For a surface that already
 *   is a box, where a boxed field draws a frame inside a frame. The focus brings the halo of a
 *   boxed field, under the line only.
 */
const looks = {
	self: {
		default:
			'bg-control hovered:not-data-focused:not-data-invalid:not-data-readonly:not-data-disabled:shadow-field-hover',
		filled: lines(
			'bg-ink/4 shadow-none data-readonly:bg-ink/4 hovered:not-data-focused:not-data-readonly:not-data-disabled:bg-ink/7',
			filledEdge.self
		),
		ghost:
			'bg-transparent shadow-none data-readonly:bg-transparent hovered:not-data-readonly:not-data-disabled:bg-hover',
		underline: lines(
			'rounded-none! border-b border-line bg-transparent shadow-none data-readonly:bg-transparent',
			'hovered:not-data-focused:not-data-readonly:not-data-disabled:border-ink/40',
			'data-focused:border-primary data-focused:shadow-focus-line',
			'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:data-focused:shadow-invalid-focus-line'
		)
	},
	within: {
		default:
			'bg-control hover:not-focus-within:not-has-[input[data-disabled]]:not-data-invalid:not-data-readonly:shadow-field-hover',
		filled: lines(
			'bg-ink/4 shadow-none data-readonly:bg-ink/4 hover:not-focus-within:not-has-[input[data-disabled]]:not-data-readonly:bg-ink/7',
			filledEdge.within
		),
		ghost:
			'bg-transparent shadow-none data-readonly:bg-transparent hover:not-focus-within:not-has-[input[data-disabled]]:not-data-readonly:bg-hover',
		underline: lines(
			'rounded-none! border-b border-line bg-transparent shadow-none data-readonly:bg-transparent',
			'hover:not-focus-within:not-has-[input[data-disabled]]:not-data-readonly:border-ink/40',
			'focus-within:border-primary focus-within:shadow-focus-line'
		)
	},
	segments: {
		default:
			'bg-control hover:not-data-focus-within:not-has-[>[role=group][data-disabled]]:not-data-readonly:shadow-field-hover',
		filled: lines(
			'bg-ink/4 shadow-none data-readonly:bg-ink/4 hover:not-data-focus-within:not-has-[>[role=group][data-disabled]]:not-data-readonly:bg-ink/7',
			filledEdge.segments
		),
		ghost:
			'bg-transparent shadow-none data-readonly:bg-transparent hover:not-data-focus-within:not-has-[>[role=group][data-disabled]]:not-data-readonly:bg-hover',
		underline: lines(
			'rounded-none! border-b border-line bg-transparent shadow-none data-readonly:bg-transparent',
			'hover:not-data-focus-within:not-has-[>[role=group][data-disabled]]:not-data-readonly:border-ink/40',
			'data-focus-within:border-primary data-focus-within:shadow-focus-line'
		)
	},
	group: {
		default:
			'bg-control hover:not-has-[>[role=group][data-focus-within]]:not-has-[>[role=group][data-readonly]]:shadow-field-hover',
		filled: lines(
			'bg-ink/4 shadow-none has-[>[role=group][data-readonly]]:bg-ink/4 hover:not-has-[>[role=group][data-focus-within]]:not-has-[>[role=group][data-readonly]]:bg-ink/7',
			filledEdge.group
		),
		ghost:
			'bg-transparent shadow-none has-[>[role=group][data-readonly]]:bg-transparent hover:not-has-[>[role=group][data-focus-within]]:not-has-[>[role=group][data-readonly]]:bg-hover',
		underline: lines(
			'rounded-none! border-b border-line bg-transparent shadow-none has-[>[role=group][data-readonly]]:bg-transparent',
			'hover:not-has-[>[role=group][data-focus-within]]:not-has-[>[role=group][data-readonly]]:border-ink/40',
			'has-[>[role=group][data-focus-within]]:border-primary has-[>[role=group][data-focus-within]]:shadow-focus-line'
		)
	}
} as const;

/**
 * The search at the head of a list that is always in sight (the autocomplete, the transfer list):
 * the filled look, so it reads as a field and not as one more row. It sits 4px in, as the rows do,
 * so its halo fits; its magnifier starts where the rows' text does, as their check sits at the
 * far end. Under it the same inset again, on top of the list's own: the first row starts two
 * insets down (8px), so the field and a lit row do not touch, whatever panel holds the list.
 */
const listSearch = lines(
	'mx-[var(--panel-pad,0.25rem)] mt-[var(--panel-pad,0.25rem)] mb-[var(--panel-pad,0.25rem)] flex shrink-0 items-center gap-[calc(var(--row-gap,0.5rem)-2px)] touch:text-heading',
	// Under the pill flag a full pill, as every field: a row's corner stops short of its height.
	'rounded-[max(var(--row-radius,0.5rem),var(--pill-radius,0px))] px-[var(--row-px,0.375rem)]',
	density.control.default,
	'transition-[box-shadow,background-color] duration-150 ease-out',
	looks.within.filled,
	'focus-within:shadow-focus'
);

/**
 * A segment of a date or a time field, lit in the primary while it holds the focus. On touch the
 * field is 40px and the first segment stands 8px inside its corner: its own corner is the
 * field's less that room, so the two run parallel.
 */
const segment = lines(
	'rounded-[max(calc(3px*var(--corner-scale,1)),var(--pill-radius,0px))] touch:rounded-[max(1px,calc(var(--control-radius,0.5rem)-0.5rem*var(--corner-scale,1)))] px-0.5 outline-hidden',
	'data-placeholder:text-ink-subtle data-[type=literal]:px-0 data-[type=literal]:text-ink-subtle',
	'data-focused:bg-primary data-focused:text-on-primary data-placeholder:data-focused:text-on-primary'
);

export const field = { box, looks, listSearch, segment } as const;

export type FieldVariant = keyof typeof looks.self;

/**
 * The three sizes. The heights are the buttons', read from the theme's density: a field and the
 * buttons beside it line up, and both grow on a touch device. Each step down takes the type, the
 * corner, the inset and the parts inside the box down with it, so `sm` reads smaller and not only
 * shorter.
 *
 * On a touch device the type of every size is 16px, tracked as a row's: under 16, iOS zooms the
 * page into the field when it takes the focus. The inset and the parts inside grow with the box.
 */
const face = {
	sm: 'rounded-[var(--control-radius-sm,0.375rem)] text-small tracking-[var(--row-tracking,normal)] touch:text-heading',
	default:
		'rounded-[var(--control-radius,0.5rem)] text-body tracking-[var(--row-tracking,normal)] touch:text-heading',
	lg: 'rounded-[var(--control-radius,0.5rem)] text-heading tracking-[var(--row-tracking,normal)]'
} as const;

/**
 * The face of a square button inside the box: its corner, the box's less the 2px it sits in by,
 * and its icon, a step with the type: on touch the 18px of every other icon, a select's chevron
 * too. Apart from its size, for a button whose fill is drawn on a part of its own.
 */
const addonFace = {
	sm: 'rounded-[calc(var(--control-radius-sm,0.375rem)-2px*var(--corner-scale,1))] [&_svg]:size-3 touch:[&_svg]:size-4',
	default:
		'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] [&_svg]:size-3.5 touch:[&_svg]:size-[var(--icon-size,1rem)]',
	lg: 'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] [&_svg]:size-4 touch:[&_svg]:size-[var(--icon-size,1rem)]'
} as const;

export const fieldSize = {
	/** The box: its height, its corner and its type. */
	box: {
		sm: lines(density.control.sm, face.sm),
		default: lines(density.control.default, face.default),
		lg: lines(density.control.lg, face.lg)
	},
	/** The corner and the type alone, for a box that grows with its content, as the textarea. */
	face,
	/**
	 * The lines of a box that holds several: their height and the room above and below them. On a
	 * touch device, where the type is one, the room makes the step: one line stands as tall as the
	 * single-line field of its size, 32, 40 and 44px.
	 */
	block: {
		sm: 'py-1 leading-4 touch:py-1.5 touch:leading-5',
		default: 'py-1.5 leading-5 touch:py-2.5',
		lg: 'py-1.5 leading-6 touch:py-2.5'
	},
	/** Where the text starts and ends inside the box, on both sides. */
	inline: { sm: 'px-1.5 touch:px-2', default: 'px-2 touch:px-2.5', lg: 'px-2.5 touch:px-3' },
	/** Where the text starts, for a box whose end holds a button. */
	start: { sm: 'ps-1.5 touch:ps-2', default: 'ps-2 touch:ps-2.5', lg: 'ps-2.5 touch:ps-3' },
	/** Where the text ends, for a box whose start holds a button. */
	end: { sm: 'pe-1.5 touch:pe-2', default: 'pe-2 touch:pe-2.5', lg: 'pe-2.5 touch:pe-3' },
	/** Where a date starts: its segments carry 2px of their own. */
	segmentStart: {
		sm: 'ps-1 touch:ps-1.5',
		default: 'ps-1.5 touch:ps-2',
		lg: 'ps-2 touch:ps-2.5'
	},
	/** The corner and the icon of a square button inside the box, without its size. */
	addonFace,
	/**
	 * A square button inside the box (a clear, a chevron, a stepper, a calendar): 2px in from the
	 * edge, with its face.
	 */
	addon: {
		sm: lines(density.insetSquare.sm, addonFace.sm),
		default: lines(density.insetSquare.default, addonFace.default),
		lg: lines(density.insetSquare.lg, addonFace.lg)
	},
	/** An icon that leads the text, as the search's glass. */
	icon: { sm: 'size-3 touch:size-3.5', default: 'size-3.5 touch:size-4', lg: 'size-4' }
} as const;

export type FieldSize = keyof typeof fieldSize.box;

/** The looks and the sizes by name, in order: for a part that lists them, as its docs do. */
export const fieldVariants = Object.keys(looks.self) as FieldVariant[];
export const fieldSizes = Object.keys(fieldSize.box) as FieldSize[];
