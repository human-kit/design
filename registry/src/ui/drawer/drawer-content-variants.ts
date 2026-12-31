import { tv, type VariantProps } from '@registry/lib/utils';
import { overlayForm } from '@registry/lib/overlay-footer';
import { sheetFrame } from '@registry/lib/presentation';

/**
 * A panel let go half way out has only the other half left to go. Its exit ends where the panel is
 * just out of view, not a whole panel past the finger: that far, on a curve that starts fast, what
 * was in view left in a frame or two. With reduced motion it fades where it was let go.
 */
const leaves = 'motion-safe:data-exiting:[--stay:0]';

/**
 * On touch a side panel is about as wide as the screen, and the finger can pull it the whole way:
 * 28px and a fade would read as a blink. It comes from its edge and goes back to it, solid, on the
 * drawer's curve and in the time of a sheet at the bottom. Reduced motion keeps only the fade.
 */
const travel = [
	'touch:motion-safe:data-exiting:[--stay:0]',
	'touch:motion-safe:data-starting-style:opacity-100 touch:motion-safe:data-exiting:opacity-100',
	'touch:motion-safe:ease-(--ease-drawer) touch:motion-safe:[transition-duration:max(220ms,calc(360ms*var(--drawer-swipe-strength,1)))]',
	'touch:motion-safe:data-exiting:ease-(--ease-drawer) touch:motion-safe:data-exiting:[transition-duration:max(200ms,calc(260ms*var(--drawer-swipe-strength,1)))]'
];

/**
 * A snap point holds the panel partly past its edge. From the left or the top that hides the start
 * of what it holds, the title and the first words, and shows the end. The parts are moved back by
 * the same distance, so the visible stretch always starts at the start, as from the other two
 * sides. A drag that opens it uncovers more of them where they stand; one that closes it takes
 * them along. The close button stays in its corner, which is in view.
 */
const holdStart = {
	left: '[&>:not([data-drawer-corner])]:[--drawer-swipe-movement-x:inherit] [&>:not([data-drawer-corner])]:[--snap-x:inherit] [&>:not([data-drawer-corner])]:[translate:min(-1*var(--snap-x,0px),max(0px,-1*var(--snap-x,0px)-var(--drawer-swipe-movement-x,0px)))]',
	top: '[&>:not([data-drawer-corner])]:[--drawer-swipe-movement-y:inherit] [&>:not([data-drawer-corner])]:[--snap-y:inherit] [&>:not([data-drawer-corner])]:[translate:0_min(-1*var(--snap-y,0px),max(0px,-1*var(--snap-y,0px)-var(--drawer-swipe-movement-y,0px)))]',
	// In step with the panel: its own duration and curve.
	move: '[&>:not([data-drawer-corner])]:[transition:translate] [&>:not([data-drawer-corner])]:[transition-duration:inherit] [&>:not([data-drawer-corner])]:[transition-timing-function:inherit] data-swiping:[&>:not([data-drawer-corner])]:[transition-property:none]'
};

/**
 * A card that floats 12px off the edge it hangs on, not a wall: it comes in sliding 28px
 * while it fades, and goes back the same way, quicker than it came. On touch it travels its whole
 * width instead (`travel`). A drag moves it with the
 * finger, and a snap point holds it partly open.
 */
export const drawerContentVariants = tv({
	base: [
		// The primitive pins the panel to its edge; the margin lifts it off the three edges it
		// touches. On a phone the margin is at least the safe area: the panel clears the rounded
		// corners, the notch and the home bar. With a phone's keyboard up, the bottom margin rides on
		// it: a sheet comes up above the keyboard and a side panel ends there, never taller than what
		// is left. The frame is every sheet's (`lib/presentation`).
		sheetFrame.edges,
		sheetFrame.surface,
		overlayForm,
		// A panel that floats has no use for the bleed the primitive paints past the edge: the
		// corners clip it, yet a phone still paints it, and the focus could scroll the panel to it.
		'*:data-drawer-bleed:hidden',
		// A layer of its own from the start, not one made, and painted again, as it sets off. Only
		// `translate`: `opacity` here would cut the glass of the cards inside off from the page.
		'will-change-[translate]',
		// Its place: the snap point, the drag and, while it comes and goes, the way outward. `--stay`
		// is 0 where that way is the whole panel's (`leaves`), and 1 where it is 28px more.
		'[translate:calc((var(--drawer-swipe-movement-x,0px)+var(--snap-x,0px))*var(--stay,1)+var(--away-x,0px))_calc((var(--drawer-swipe-movement-y,0px)+var(--snap-y,0px))*var(--stay,1)+var(--away-y,0px))]',
		'data-starting-style:[--away-x:var(--from-x,0px)] data-starting-style:[--away-y:var(--from-y,0px)] data-starting-style:opacity-0',
		'data-exiting:[--away-x:var(--from-x,0px)] data-exiting:[--away-y:var(--from-y,0px)] data-exiting:opacity-0',
		// It arrives in 260ms and leaves in 180ms. A flick sends it off faster than a slow
		// release, as the primitive gives the strength of the throw, but never at once: under a
		// floor the panel would vanish instead of travel.
		'transition-[translate,opacity] ease-(--ease-out-quint) [transition-duration:max(180ms,calc(260ms*var(--drawer-swipe-strength,1)))]',
		'data-exiting:ease-(--ease-out-cubic) data-exiting:[transition-duration:max(140ms,calc(180ms*var(--drawer-swipe-strength,1)))]',
		'data-swiping:transition-none data-swiping:select-none',
		'motion-reduce:[--from-x:0px] motion-reduce:[--from-y:0px]',
		// With a drawer opened over it, as a select's sheet over a form's, it steps back in the
		// curtain's shade: the one over it has no curtain of its own, so the page is not darkened
		// twice.
		'after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:bg-(--fall) after:opacity-0 after:transition-opacity after:duration-260 data-nested-drawer-open:after:opacity-100'
	],
	variants: {
		/** No surface of its own, for content that draws its own cards: the menu's action sheet. */
		bare: {
			// The frosted material, where its flag is on.
			false: 'glass',
			true: 'overflow-visible rounded-none bg-transparent shadow-none'
		},
		side: {
			right: [
				'[--from-x:28px] [--snap-x:var(--drawer-snap-point-offset)]',
				'touch:motion-safe:[--from-x:calc(100%+max(0.75rem,env(safe-area-inset-right)))]',
				travel
			],
			left: [
				'[--from-x:-28px] [--snap-x:var(--drawer-snap-point-offset)]',
				'touch:motion-safe:[--from-x:calc(-100%-max(0.75rem,env(safe-area-inset-left)))]',
				travel,
				holdStart.left,
				holdStart.move
			],
			// A sheet at the top or the bottom is wide and short: 28px and a fade would read as a
			// blink. It travels the whole way from its edge instead, solid, on the drawer's curve,
			// as a sheet that is pulled and let go. Reduced motion keeps only the fade.
			bottom: [
				sheetFrame.centred,
				leaves,
				'[--from-y:calc(100%+0.75rem)] [--snap-y:var(--drawer-snap-point-offset)]',
				'data-starting-style:opacity-100 data-exiting:opacity-100 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-exiting:opacity-0',
				'ease-(--ease-drawer) [transition-duration:max(220ms,calc(360ms*var(--drawer-swipe-strength,1)))] data-exiting:ease-(--ease-drawer) data-exiting:[transition-duration:max(200ms,calc(260ms*var(--drawer-swipe-strength,1)))]'
			],
			top: [
				sheetFrame.centred,
				leaves,
				'[--from-y:calc(-100%-0.75rem)] [--snap-y:var(--drawer-snap-point-offset)]',
				holdStart.top,
				holdStart.move,
				'data-starting-style:opacity-100 data-exiting:opacity-100 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-exiting:opacity-0',
				'ease-(--ease-drawer) [transition-duration:max(220ms,calc(360ms*var(--drawer-swipe-strength,1)))] data-exiting:ease-(--ease-drawer) data-exiting:[transition-duration:max(200ms,calc(260ms*var(--drawer-swipe-strength,1)))]'
			]
		},
		/**
		 * How wide it gets. A side panel takes the width; a sheet at the top or the bottom spans a
		 * phone and, from the `sm` width up, stands centred at most that wide.
		 */
		size: {
			sm: '',
			md: '',
			lg: ''
		}
	},
	compoundVariants: [
		{ side: ['left', 'right'], size: 'sm', class: 'w-80 max-w-[calc(100vw-1.5rem)]' },
		{ side: ['left', 'right'], size: 'md', class: 'w-96 max-w-[calc(100vw-1.5rem)]' },
		{ side: ['left', 'right'], size: 'lg', class: 'w-128 max-w-[calc(100vw-1.5rem)]' },
		{ side: ['top', 'bottom'], size: 'sm', class: 'sm:max-w-md' },
		{ side: ['top', 'bottom'], size: 'md', class: 'sm:max-w-xl' },
		{ side: ['top', 'bottom'], size: 'lg', class: 'sm:max-w-3xl' }
	],
	defaultVariants: {
		bare: false,
		side: 'right',
		size: 'md'
	}
});

export type DrawerSize = NonNullable<VariantProps<typeof drawerContentVariants>['size']>;
export type DrawerSide = NonNullable<VariantProps<typeof drawerContentVariants>['side']>;
