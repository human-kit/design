import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/** A round button over the slides, on the surface of what floats. */
const overlayButton = [
	'z-10 grid shrink-0 cursor-pointer place-items-center rounded-full bg-overlay text-ink-muted shadow-lg outline-hidden',
	density.square.default,
	density.icons.default,
	'press transition-[color,box-shadow,opacity,scale] hovered:text-ink data-focus-visible:shadow-focus',
	'data-disabled:cursor-not-allowed [&_svg]:pointer-events-none'
];

/** An arrow sits in the cell of the slides, half way along its side. */
const arrow = [
	...overlayButton,
	'col-start-1 row-start-1 m-1 self-center',
	// At its end an arrow would only cover the slide: it goes, but shows to a keyboard that is on it.
	'data-disabled:pointer-events-none data-disabled:opacity-0 data-disabled:data-focus-visible:opacity-45',
	// It lets go of the pointer a moment late: quick taps to the end must not land on the slide.
	'data-disabled:[transition:opacity_150ms,pointer-events_0s_linear_700ms_allow-discrete]',
	// With all of the slides in view there is nowhere to go.
	'[[data-carousel-root]:not([data-has-overflow-x],[data-has-overflow-y])>&]:hidden',
	'[[data-orientation=vertical]>&]:justify-self-center'
];

export const carouselVariants = tv({
	slots: {
		// The slides, and what floats on them, share the first cell. The rest goes under it.
		root: [
			'group/carousel grid w-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 text-body text-ink',
			'[--carousel-gap:0.75rem] data-[orientation=vertical]:grid-cols-[minmax(0,1fr)_auto]'
		],
		// The room round the slides keeps their shadows and focus rings from being clipped. It is
		// less than the gap, so the next slide does not show in it.
		viewport: [
			'col-start-1 row-start-1 -m-2 scroll-p-2 rounded-[calc(var(--panel-radius,0.75rem)+0.5rem)] p-2 outline-hidden',
			'data-focus-visible:shadow-focus data-dragging:cursor-grabbing data-dragging:select-none'
		],
		item: 'relative min-w-0',
		previous: [
			...arrow,
			'justify-self-start [[data-orientation=vertical]>&]:self-start [[data-orientation=vertical]>&]:[&_svg]:rotate-90'
		],
		next: [
			...arrow,
			'justify-self-end [[data-orientation=vertical]>&]:self-end [[data-orientation=vertical]>&]:[&_svg]:rotate-90'
		],
		autoplay: [
			...overlayButton,
			'col-start-1 row-start-1 m-1 self-start justify-self-end',
			'[[data-carousel-root]:not([data-has-overflow-x],[data-has-overflow-y])>&]:hidden'
		],
		triggers: [
			'flex min-w-0 items-center justify-center',
			'[[data-carousel-root]:not([data-has-overflow-x],[data-has-overflow-y])>&]:hidden',
			'data-[orientation=vertical]:col-start-2 data-[orientation=vertical]:row-start-1 data-[orientation=vertical]:flex-col'
		],
		// A dot: a small mark in a target of its own.
		dot: [
			'group/dot grid h-6 min-w-4 shrink-0 cursor-pointer place-items-center px-0.5 outline-hidden touch:h-9 touch:min-w-6',
			'[[data-orientation=vertical]>&]:h-auto [[data-orientation=vertical]>&]:min-h-4 [[data-orientation=vertical]>&]:w-6 [[data-orientation=vertical]>&]:py-0.5'
		],
		mark: [
			// It stretches and darkens as its slide comes, by the progress of the carousel.
			'relative block h-1.5 w-[calc(0.375rem+var(--carousel-current,0)*0.875rem)] overflow-hidden rounded-full',
			'bg-[color-mix(in_oklab,var(--color-ink)_calc(20%+var(--carousel-current,0)*75%),transparent)]',
			'group-data-current/dot:[--carousel-current:1] group-data-focus-visible/dot:shadow-focus',
			'[[data-orientation=vertical]>*>&]:h-[calc(0.375rem+var(--carousel-current,0)*0.875rem)] [[data-orientation=vertical]>*>&]:w-1.5',
			// With autoplay on, the current dot fills with the time of its slide.
			'group-data-current/dot:group-data-rotating/carousel:bg-ink/20',
			"after:absolute after:inset-0 after:origin-left after:rounded-full after:bg-ink after:content-[''] after:[scale:0_1]",
			'group-data-current/dot:group-data-rotating/carousel:after:animate-carousel-time'
		],
		// A strip of pictures: the current one in full, with a ring of ink.
		// Room for the ring of the current one, taken back outside: the strip starts where a slide does.
		thumbnails: '-m-1 justify-start gap-2 overflow-auto p-1 [scrollbar-width:none]',
		thumbnail: [
			'relative shrink-0 cursor-pointer overflow-hidden rounded-[var(--control-radius,0.5rem)] opacity-55 outline-hidden',
			'transition-[opacity,box-shadow] duration-150 ease-out hovered:opacity-100',
			'data-current:opacity-100 data-current:shadow-[0_0_0_2px_var(--color-ink)] data-focus-visible:shadow-focus data-focus-visible:opacity-100'
		],
		status: ['justify-self-center text-ink-muted tabular-nums', density.text.meta]
	},
	variants: {
		/** The slides that are cut off at a side fade into the page. */
		edgeFade: {
			true: {
				viewport: [
					'[--fade-start:0px] [--fade-end:0px] data-overflow-x-start:[--fade-start:2.5rem] data-overflow-x-end:[--fade-end:2.5rem]',
					'data-[orientation=horizontal]:[mask-image:linear-gradient(to_right,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent)]',
					'data-overflow-y-start:[--fade-start:2.5rem] data-overflow-y-end:[--fade-end:2.5rem]',
					'data-[orientation=vertical]:[mask-image:linear-gradient(to_bottom,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent)]'
				]
			}
		},
		/**
		 * On a touch device a finger moves the slides, so the arrows leave the eye. They stay for a
		 * screen reader and for a keyboard, which shows the one it is on.
		 */
		touchArrows: {
			false: {
				previous: 'touch:not-data-focus-visible:sr-only',
				next: 'touch:not-data-focus-visible:sr-only'
			}
		}
	}
});
