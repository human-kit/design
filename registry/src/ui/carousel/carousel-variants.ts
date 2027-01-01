import '@registry/lib/press';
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
			'col-start-1 row-start-1 -m-2 scroll-p-2 rounded-[calc(var(--panel-radius,0.75rem)+0.5rem*var(--corner-scale,1))] p-2 outline-hidden',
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
			'group-data-current/dot:group-data-rotating/carousel:after:animate-carousel-time',
			// A finger that holds the slides holds the clock too.
			'group-has-[[data-carousel-viewport]:active]/carousel:after:[animation-play-state:paused]'
		],
		// A strip of pictures: the current one in full, with a ring of ink.
		// Room for the ring of the current one, taken back outside: the strip starts where a slide does.
		thumbnails: [
			'relative -m-1 justify-start gap-2 overflow-auto p-1 [scrollbar-width:none]',
			// The ring that travels with the slides (`thumbnailRing`). Until it is measured, the
			// current picture draws its own.
			"data-ring-ready:after:pointer-events-none data-ring-ready:after:absolute data-ring-ready:after:content-['']",
			'data-ring-ready:after:top-(--ring-y) data-ring-ready:after:left-(--ring-x) data-ring-ready:after:h-(--ring-height) data-ring-ready:after:w-(--ring-width)',
			'data-ring-ready:after:rounded-[var(--control-radius,0.5rem)] data-ring-ready:after:shadow-[0_0_0_2px_var(--color-ink)]',
			// On a loop, the way from the last to the first is not travelled: the ring waits at the end.
			'data-ring-ready:after:[translate:calc(min(var(--carousel-progress,0),var(--ring-steps))/var(--ring-steps)*var(--ring-travel-x))_calc(min(var(--carousel-progress,0),var(--ring-steps))/var(--ring-steps)*var(--ring-travel-y))]',
			'data-ring-ready:*:data-current:shadow-none'
		],
		thumbnail: [
			'relative shrink-0 cursor-pointer overflow-hidden rounded-[var(--control-radius,0.5rem)] outline-hidden',
			// It comes up to full with its slide, under the finger.
			'press opacity-[calc(0.55+var(--carousel-current,0)*0.45)] hovered:opacity-100',
			'data-current:[--carousel-current:1] data-current:shadow-[0_0_0_2px_var(--color-ink)] data-focus-visible:shadow-focus data-focus-visible:opacity-100'
		],
		// Over the sides of the viewport, under the arrows: the blur a cut slide goes into.
		edgeStart:
			'relative z-[1] col-start-1 row-start-1 -my-2 -ml-2 justify-self-start [--scroll-edge-size:2.5rem] [--scroll-edge-wash:0.3] [&_[data-scroll-edge-effect]>*]:[clip-path:var(--edge-clip,inset(50%))]',
		edgeEnd:
			'relative z-[1] col-start-1 row-start-1 -my-2 -mr-2 justify-self-end [--scroll-edge-size:2.5rem] [--scroll-edge-wash:0.3] [&_[data-scroll-edge-effect]>*]:[clip-path:var(--edge-clip,inset(50%))]',
		status: ['justify-self-center text-ink-muted tabular-nums', density.text.meta]
	},
	variants: {
		/** The slides cut off at a side blur into it; in a vertical one they fade. */
		edgeFade: {
			true: {
				viewport: [
					'[--fade-start:0px] [--fade-end:0px]',
					'data-overflow-y-start:[--fade-start:2.5rem] data-overflow-y-end:[--fade-end:2.5rem]',
					'data-[orientation=vertical]:[mask-image:linear-gradient(to_bottom,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent)]'
				]
			}
		},
		/** See `effect` on the root. It follows `--carousel-slide-progress`, so it moves with the finger. */
		effect: {
			none: {},
			depth: {
				item: [
					'[&>*]:[scale:calc(1-min(max(var(--carousel-slide-progress,0),-1*var(--carousel-slide-progress,0)),1)*0.1)]',
					'[&>*]:opacity-[calc(1-min(max(var(--carousel-slide-progress,0),-1*var(--carousel-slide-progress,0)),1)*0.45)]',
					'motion-reduce:[&>*]:[scale:1]!'
				]
			},
			parallax: {
				item: [
					'overflow-hidden rounded-[var(--panel-radius,0.75rem)] [&>*]:overflow-hidden [&>*]:rounded-[inherit]',
					'[&_[data-carousel-media]]:[translate:calc(var(--carousel-slide-progress,0)*-35%)_0]',
					'rtl:[&_[data-carousel-media]]:[translate:calc(var(--carousel-slide-progress,0)*35%)_0]',
					'motion-reduce:[&_[data-carousel-media]]:[translate:none]!'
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
