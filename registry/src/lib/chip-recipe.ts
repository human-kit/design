/**
 * A removable chip inside a field: a tag of the tags input, and any part that later shows a
 * chosen value the same way. Neutral, as every selected thing in the kit, and set 2px inside the
 * box of its field, with the corner that runs parallel to the box's.
 */
import { density } from '@registry/lib/density';

/** On the grey field a chip stands out as a light one; on a white box or none it is grey. */
const onGrey = 'bg-surface shadow-tag dark:bg-ink/12 dark:shadow-none';

/** The chip, by the look of the field it sits in. */
const look = {
	default: onGrey,
	filled: onGrey,
	outline: 'bg-ink/6',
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
		'rounded-[calc(var(--control-radius-sm,0.375rem)-2px*var(--corner-scale,1))] corner-control text-caption touch:text-label'
	],
	default: [
		density.inset.default,
		'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] corner-control'
	],
	lg: [
		density.inset.lg,
		'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] corner-control'
	]
} as const;

/** The square button that removes the chip. Its target reaches past it on touch. */
const remove = [
	'relative grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
	'transition-ink hovered:bg-ink/8 hovered:text-ink data-pressed:bg-ink/12',
	"touch:after:absolute touch:after:-inset-1 touch:after:content-['']",
	'[&_svg]:pointer-events-none'
];

const removeSize = {
	sm: 'size-4 touch:size-6 rounded-[calc(var(--control-radius-sm,0.375rem)-4px*var(--corner-scale,1))] corner-control [&_svg]:size-3 touch:[&_svg]:size-3.5',
	default:
		'size-4.5 touch:size-8 rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px*var(--corner-scale,1)))] corner-control [&_svg]:size-3 touch:[&_svg]:size-4',
	lg: 'size-5.5 touch:size-9 rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px*var(--corner-scale,1)))] corner-control [&_svg]:size-3.5 touch:[&_svg]:size-4'
} as const;

/**
 * A chip that begins with an avatar: the picture takes the same room over, under and before it,
 * 2px under a mouse and 4px on touch, and its corner runs parallel to the chip's. The text's line
 * is as tall as the picture, so both sit on the chip's middle and the truncating box cuts neither.
 * Written out per step: Tailwind finds a class only as it reads in the source.
 */
const avatarShared = [
	'has-[[data-avatar-root]]:ps-0.5 has-[[data-avatar-root]]:touch:ps-1',
	'[&_[data-avatar-root]]:me-1 [&_[data-avatar-root]]:shrink-0 [&_[data-avatar-root]]:align-top',
	'[&_[data-avatar-root]>*]:text-[0.5rem] touch:[&_[data-avatar-root]>*]:text-[0.6875rem]'
];

const avatar = {
	sm: {
		chip: [
			avatarShared,
			'[&_[data-avatar-root]]:size-[calc(var(--control-height-sm,1.5rem)-8px)] touch:[&_[data-avatar-root]]:size-[calc(var(--control-height-sm,1.5rem)-12px)]',
			'[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius-sm,0.375rem)-4px*var(--corner-scale,1)))] corner-control touch:[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius-sm,0.375rem)-6px*var(--corner-scale,1)))]'
		],
		text: 'has-[[data-avatar-root]]:leading-[calc(var(--control-height-sm,1.5rem)-8px)] has-[[data-avatar-root]]:touch:leading-[calc(var(--control-height-sm,1.5rem)-12px)]'
	},
	default: {
		chip: [
			avatarShared,
			'[&_[data-avatar-root]]:size-[calc(var(--control-height,1.625rem)-8px)] touch:[&_[data-avatar-root]]:size-[calc(var(--control-height,1.625rem)-12px)]',
			'[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px*var(--corner-scale,1)))] corner-control touch:[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius,0.5rem)-6px*var(--corner-scale,1)))]'
		],
		text: 'has-[[data-avatar-root]]:leading-[calc(var(--control-height,1.625rem)-8px)] has-[[data-avatar-root]]:touch:leading-[calc(var(--control-height,1.625rem)-12px)]'
	},
	lg: {
		chip: [
			avatarShared,
			'[&_[data-avatar-root]]:size-[calc(var(--control-height-lg,1.875rem)-8px)] touch:[&_[data-avatar-root]]:size-[calc(var(--control-height-lg,1.875rem)-12px)]',
			'[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius,0.5rem)-4px*var(--corner-scale,1)))] corner-control touch:[&_[data-avatar-root]]:rounded-[max(2px,calc(var(--control-radius,0.5rem)-6px*var(--corner-scale,1)))]'
		],
		text: 'has-[[data-avatar-root]]:leading-[calc(var(--control-height-lg,1.875rem)-8px)] has-[[data-avatar-root]]:touch:leading-[calc(var(--control-height-lg,1.875rem)-12px)]'
	}
} as const;

export const chip = { base, look, size, remove, removeSize, avatar } as const;
