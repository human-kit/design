/**
 * A removable chip inside a field: a tag of the tags input, and any part that later shows a
 * chosen value the same way. Neutral, as every selected thing in the kit, and set 2px inside the
 * box of its field, with the corner that runs parallel to the box's.
 */
import { density } from '@registry/lib/density';

/** The chip, by the look of the field it sits in. */
const look = {
	default: 'bg-ink/6',
	// The box is grey already, so the chip stands out of it as a white one.
	filled: 'bg-surface shadow-control',
	ghost: 'bg-ink/6',
	underline: 'bg-ink/6'
} as const;

const base = [
	'relative inline-flex max-w-full min-w-0 cursor-default items-center gap-1 ps-1.5 pe-1.5 text-ink outline-hidden select-none touch:ps-2.5',
	// The button sits 2px in, as a field's buttons do in their box.
	'has-[button]:pe-0.5',
	'data-focused:bg-ink/12 data-focus-visible:shadow-focus',
	'data-editing:bg-transparent data-editing:shadow-focus data-editing:pe-1.5',
	// The mark stays while it is true; the bump only draws the eye to it.
	'data-duplicate:bg-ink/14 data-duplicate:animate-chip-bump motion-reduce:animate-none!',
	'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-entering:animation-duration-[100ms]',
	'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95 data-exiting:animation-duration-[100ms] data-exiting:fill-mode-forwards'
];

const size = {
	sm: [
		density.inset.sm,
		'rounded-[calc(var(--control-radius-sm,0.375rem)-2px)] text-caption touch:text-label'
	],
	default: [density.inset.default, 'rounded-[calc(var(--control-radius,0.5rem)-2px)]'],
	lg: [density.inset.lg, 'rounded-[calc(var(--control-radius,0.5rem)-2px)]']
} as const;

/** The square button that removes the chip. Its target reaches past it on touch. */
const remove = [
	'relative grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
	'transition-ink hovered:bg-ink/8 hovered:text-ink data-pressed:bg-ink/12',
	"touch:after:absolute touch:after:-inset-1 touch:after:content-['']",
	'[&_svg]:pointer-events-none'
];

const removeSize = {
	sm: 'size-4 touch:size-6 rounded-[calc(var(--control-radius-sm,0.375rem)-4px)] [&_svg]:size-3 touch:[&_svg]:size-3.5',
	default:
		'size-4.5 touch:size-8 rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px))] [&_svg]:size-3 touch:[&_svg]:size-4',
	lg: 'size-5.5 touch:size-9 rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px))] [&_svg]:size-3.5 touch:[&_svg]:size-4'
} as const;

export const chip = { base, look, size, remove, removeSize } as const;
