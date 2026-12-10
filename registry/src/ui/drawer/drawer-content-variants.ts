import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A card that floats 12px off the edge it hangs on, not a wall: it comes in sliding 28px
 * while it fades, and goes back the same way, quicker than it came. A drag moves it with the
 * finger, and a snap point holds it partly open.
 */
export const drawerContentVariants = tv({
	base: [
		// The primitive pins the panel to its edge; the margin lifts it off the three edges it
		// touches. The bleed the primitive paints past the edge is clipped by the corners. On a
		// phone the margin is at least the safe area: the panel clears the rounded corners, the
		// notch and the home bar.
		'mt-[max(0.75rem,env(safe-area-inset-top))] mr-[max(0.75rem,env(safe-area-inset-right))] mb-[max(0.75rem,env(safe-area-inset-bottom))] ml-[max(0.75rem,env(safe-area-inset-left))]',
		'flex flex-col overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay text-body text-ink shadow-xl outline-hidden',
		// Its place: the snap point, the drag and, while it comes and goes, 28px outward.
		'[translate:calc(var(--drawer-swipe-movement-x)+var(--snap-x,0px)+var(--away-x,0px))_calc(var(--drawer-swipe-movement-y)+var(--snap-y,0px)+var(--away-y,0px))]',
		'data-starting-style:[--away-x:var(--from-x,0px)] data-starting-style:[--away-y:var(--from-y,0px)] data-starting-style:opacity-0',
		'data-exiting:[--away-x:var(--from-x,0px)] data-exiting:[--away-y:var(--from-y,0px)] data-exiting:opacity-0',
		// It arrives in 260ms and leaves in 180ms. A flick sends it off faster than a slow
		// release, as the primitive gives the strength of the throw, but never at once: under a
		// floor the panel would vanish instead of travel.
		'transition-[translate,opacity] ease-(--ease-out-quint) [transition-duration:max(180ms,calc(260ms*var(--drawer-swipe-strength,1)))]',
		'data-exiting:ease-(--ease-out-cubic) data-exiting:[transition-duration:max(140ms,calc(180ms*var(--drawer-swipe-strength,1)))]',
		'data-swiping:transition-none data-swiping:select-none',
		'motion-reduce:[--from-x:0px] motion-reduce:[--from-y:0px]'
	],
	variants: {
		side: {
			right:
				'max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))] [--from-x:28px] [--snap-x:var(--drawer-snap-point-offset)]',
			left: 'max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))] [--from-x:-28px] [--snap-x:var(--drawer-snap-point-offset)]',
			// A sheet at the top or the bottom is wide and short: 28px and a fade would read as a
			// blink. It travels the whole way from its edge instead, solid, on the drawer's curve,
			// as a sheet that is pulled and let go. Reduced motion keeps only the fade.
			bottom: [
				'max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))] sm:mx-auto sm:w-[calc(100%-1.5rem)] [--from-y:calc(100%+0.75rem)] [--snap-y:var(--drawer-snap-point-offset)]',
				'data-starting-style:opacity-100 data-exiting:opacity-100 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-exiting:opacity-0',
				'ease-(--ease-drawer) [transition-duration:max(220ms,calc(360ms*var(--drawer-swipe-strength,1)))] data-exiting:ease-(--ease-drawer) data-exiting:[transition-duration:max(200ms,calc(260ms*var(--drawer-swipe-strength,1)))]'
			],
			top: [
				'max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))] sm:mx-auto sm:w-[calc(100%-1.5rem)] [--from-y:calc(-100%-0.75rem)] [--snap-y:var(--drawer-snap-point-offset)]',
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
	defaultVariants: { side: 'right', size: 'md' }
});

export type DrawerSize = NonNullable<VariantProps<typeof drawerContentVariants>['size']>;
export type DrawerSide = NonNullable<VariantProps<typeof drawerContentVariants>['side']>;
