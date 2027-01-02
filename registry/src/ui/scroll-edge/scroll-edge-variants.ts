import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * Where a scroll edge stands and how far its effect reaches. The effect's look, the blur, the
 * wash and when they show, is in theme.css.
 */
export const scrollEdgeVariants = tv({
	slots: {
		// The box lets the pointer through to the content under it; what it holds takes it.
		root: 'pointer-events-none z-10 rounded-[inherit] [&>:not([data-scroll-edge-effect])]:pointer-events-auto',
		effect: 'pointer-events-none absolute -z-10 rounded-[inherit] print:hidden'
	},
	variants: {
		side: {
			top: { root: 'top-0', effect: 'top-[calc(-1*var(--scroll-edge-safe,0px))]' },
			bottom: { root: 'bottom-0', effect: 'bottom-[calc(-1*var(--scroll-edge-safe,0px))]' },
			left: {
				root: 'left-0 shrink-0 self-stretch',
				effect: 'inset-y-0 left-[calc(-1*var(--scroll-edge-safe,0px))]'
			},
			right: {
				root: 'right-0 shrink-0 self-stretch',
				effect: 'inset-y-0 right-[calc(-1*var(--scroll-edge-safe,0px))]'
			}
		},
		position: { sticky: { root: 'sticky' }, fixed: { root: 'fixed' } },
		/** Set by the component when it has children. With none it takes no room of its own. */
		holds: { true: {}, false: {} },
		wash: {
			canvas: { root: '[--scroll-edge-color:var(--canvas)]' },
			surface: { root: '[--scroll-edge-color:var(--surface)]' },
			overlay: { root: '[--scroll-edge-color:var(--overlay)]' }
		}
	},
	compoundVariants: [
		// The reach is `size` from the edge, on top of the safe area. Unset, it is the box of what
		// the edge holds; with nothing in it a tenth of what scrolls, from 1.25rem to 2.5rem
		// (`--scroll-edge-room`), or past what floats over it from outside (`--scroll-edge-clear-*`). A bare edge is as tall as that float: the room it takes in
		// the content keeps the first and the last row clear.
		{
			side: ['top', 'bottom'],
			holds: false,
			class: {
				root: 'h-[var(--scroll-edge-clear,0px)] shrink-0 print:h-0',
				effect:
					'h-[calc(var(--scroll-edge-size,max(clamp(1.25rem,var(--scroll-edge-room,100vh)*0.1,2.5rem),var(--scroll-edge-clear,0px)*var(--scroll-edge-overshoot,1.4)))+var(--scroll-edge-safe,0px))]'
			}
		},
		{
			side: ['top', 'bottom'],
			holds: true,
			class: {
				effect: 'h-[calc(var(--scroll-edge-size,100%)+var(--scroll-edge-safe,0px))]'
			}
		},
		{
			side: ['left', 'right'],
			holds: false,
			class: {
				root: 'w-0',
				effect:
					'w-[calc(var(--scroll-edge-size,clamp(1.25rem,var(--scroll-edge-room,100vw)*0.1,2.5rem))+var(--scroll-edge-safe,0px))]'
			}
		},
		{
			side: ['left', 'right'],
			holds: true,
			class: {
				effect: 'w-[calc(var(--scroll-edge-size,100%)+var(--scroll-edge-safe,0px))]'
			}
		},
		{ side: ['top', 'bottom'], position: 'sticky', class: { effect: 'inset-x-0' } },
		// Fixed, it meets the screen's edges: what it holds keeps out of the notch and the home
		// bar with a clear border, which the padding of a class does not replace, and the effect
		// runs on under it. Needs `viewport-fit=cover`.
		{
			side: ['top', 'bottom'],
			position: 'fixed',
			class: {
				root: 'inset-x-0 border-r-[length:env(safe-area-inset-right)] border-l-[length:env(safe-area-inset-left)] border-transparent',
				effect:
					'right-[calc(-1*env(safe-area-inset-right))] left-[calc(-1*env(safe-area-inset-left))]'
			}
		},
		{ side: ['left', 'right'], position: 'fixed', class: { root: 'inset-y-0' } },
		{
			side: 'top',
			position: 'fixed',
			class: {
				root: 'border-t-[length:env(safe-area-inset-top)] [--scroll-edge-safe:env(safe-area-inset-top)]'
			}
		},
		{
			side: 'bottom',
			position: 'fixed',
			class: {
				root: 'border-b-[length:env(safe-area-inset-bottom)] [--scroll-edge-safe:env(safe-area-inset-bottom)]'
			}
		},
		{
			side: 'left',
			position: 'fixed',
			class: {
				root: 'border-l-[length:env(safe-area-inset-left)] border-transparent [--scroll-edge-safe:env(safe-area-inset-left)]'
			}
		},
		{
			side: 'right',
			position: 'fixed',
			class: {
				root: 'border-r-[length:env(safe-area-inset-right)] border-transparent [--scroll-edge-safe:env(safe-area-inset-right)]'
			}
		}
	],
	defaultVariants: { side: 'top', position: 'sticky', holds: false, wash: 'canvas' }
});

type Variants = VariantProps<typeof scrollEdgeVariants>;
export type ScrollEdgeSide = NonNullable<Variants['side']>;
export type ScrollEdgePosition = NonNullable<Variants['position']>;
/** `blur` blurs the content under the wash, `fade` only washes it away. */
export type ScrollEdgeVariant = 'blur' | 'fade';
export type ScrollEdgeWash = NonNullable<Variants['wash']>;
