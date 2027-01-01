import { tv } from '@registry/lib/utils';

/**
 * A region that scrolls on its own: the browser's scrolling, kept, with a thin thumb in the
 * kit's grey drawn over the content, so the page does not shift when it appears. It shows while
 * scrolling and fades at rest, widens near a mouse or under the finger that holds it, and
 * shrinks against an end pulled past, as iOS's indicator does. With `fade`,
 * the content thins out at an edge it continues past, so the cut reads as more to come. When it
 * overflows it takes the keyboard's focus, so the arrows scroll it too.
 */
export const scrollAreaVariants = tv({
	slots: {
		// The box: sizing, corners and surface. A column, so a height on it holds the viewport.
		root: 'flex min-h-0 min-w-0 flex-col rounded-[inherit]',
		viewport:
			'min-h-0 min-w-0 flex-1 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset focus-visible:mask-none',
		// At least the scroller's height, so a layout on it can centre or stretch.
		content: 'min-h-full rounded-[inherit]',
		// The padding holds the thumb off the edge, with more at the ends to clear a rounded corner.
		// It comes at once and leaves slowly, as an indicator does; near a mouse, a faint track.
		scrollbar: [
			'z-1 flex rounded-full p-0.5 data-[orientation=vertical]:py-1 data-[orientation=horizontal]:px-1 touch:data-[orientation=vertical]:py-1.5 touch:data-[orientation=horizontal]:px-1.5',
			'data-[orientation=vertical]:w-3 data-[orientation=horizontal]:h-3',
			// On a rounded area the track ends where the corners do (motion.ts), and under a header
			// or a footer where they do.
			'data-[orientation=vertical]:mt-[max(var(--scroll-bar-top,0px),var(--thumb-inset-start,0px)-4px)] data-[orientation=vertical]:mb-[max(var(--scroll-bar-bottom,0px),var(--thumb-inset-end,0px)-4px)] data-[orientation=horizontal]:ml-[max(0px,var(--thumb-inset-start,0px)-4px)] data-[orientation=horizontal]:mr-[max(0px,var(--thumb-inset-end,0px)-4px)]',
			'touch:data-[orientation=vertical]:mt-[max(var(--scroll-bar-top,0px),var(--thumb-inset-start,0px)-6px)] touch:data-[orientation=vertical]:mb-[max(var(--scroll-bar-bottom,0px),var(--thumb-inset-end,0px)-6px)] touch:data-[orientation=horizontal]:ml-[max(0px,var(--thumb-inset-start,0px)-6px)] touch:data-[orientation=horizontal]:mr-[max(0px,var(--thumb-inset-end,0px)-6px)]',
			'transition-[opacity,visibility,background-color] duration-100 ease-out not-data-visible:duration-500',
			'data-near:pointer-events-auto! data-near:bg-ink/5 data-near:opacity-100! data-dragging:bg-ink/5 data-pulled:opacity-100!'
		],
		// Drawn full and clipped to a sliver at rest, so it widens with its round ends whole. The
		// cuts at the ends are what it loses against a pulled edge (motion.ts).
		thumb: [
			// No radius of its own: the clip rounds it, or a sliver would be cut out of the wide
			// pill, flat along one side.
			'bg-ink/28 [--thumb-slim:4.5px]',
			'transition-[clip-path,background-color] duration-(--duration-spring-snappy) ease-spring-snappy motion-reduce:transition-none',
			'data-[orientation=vertical]:[clip-path:inset(var(--thumb-cut-start,0px)_0_var(--thumb-cut-end,0px)_var(--thumb-slim)_round_9999px)]',
			'rtl:data-[orientation=vertical]:[clip-path:inset(var(--thumb-cut-start,0px)_var(--thumb-slim)_var(--thumb-cut-end,0px)_0_round_9999px)]',
			'data-[orientation=horizontal]:[clip-path:inset(var(--thumb-slim)_var(--thumb-cut-end,0px)_0_var(--thumb-cut-start,0px)_round_9999px)]',
			'in-data-near:bg-ink/45 in-data-near:[--thumb-slim:0px] data-dragging:bg-ink/55 data-dragging:[--thumb-slim:0px] active:[--thumb-slim:0px]',
			// Against an end it follows the finger, not a transition.
			'in-data-pulled:transition-none'
		]
	},
	variants: {
		// Each edge fades over what is left to scroll toward it, up to 1.5rem, and 0.75rem across,
		// where a longer one washes out a whole dark chip (theme.css). Where
		// CSS cannot follow the scroll, the lengths come from the root's variables.
		fade: { vertical: {}, horizontal: {}, none: {} }
	},
	compoundVariants: [
		{
			fade: 'vertical',
			class: {
				viewport: [
					'scroll-fade-y',
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-start:min(var(--scroll-area-overflow-y-start),1.5rem)]',
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-end:min(var(--scroll-area-overflow-y-end),1.5rem)]'
				]
			}
		},
		{
			fade: 'horizontal',
			class: {
				viewport: [
					'scroll-fade-x',
					// What is brought into view, by focus or by a script, lands clear of the fade.
					'scroll-px-3',
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-start:min(var(--scroll-area-overflow-x-start),0.75rem)]',
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-end:min(var(--scroll-area-overflow-x-end),0.75rem)]'
				]
			}
		}
	],
	defaultVariants: { fade: 'none' }
});

export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

// What lays out the children, and what only works on the element that scrolls. Variants such as
// `sm:` are read past; `*:` and `[&>…]` point at the children whatever follows them.
const CONTENT =
	/^-?(p[xytrblse]?-|gap-|space-[xy]-|divide-|grid-|columns-|items-|justify-(?!self)|content-|place-(items|content)-|flex$|grid$|flex-(row|col|wrap|nowrap))/;
const VIEWPORT = /^-?(scroll-|snap-(x|y|both|none|mandatory|proximity)$|overscroll-)/;

/**
 * Splits one `class` between the box, the scroller and the content inside it, so a padding or a
 * layout written on the area lands on the element that holds the children.
 */
export function splitScrollAreaClass(value = '') {
	const box: string[] = [];
	const viewport: string[] = [];
	const content: string[] = [];
	for (const name of value.split(/\s+/).filter(Boolean)) {
		const utility = name
			.split(/:(?![^[]*\])/)
			.at(-1)!
			.replace(/^!|!$/g, '');
		if (/^\*{1,2}:|\[&[>_ ]/.test(name) || CONTENT.test(utility)) content.push(name);
		else if (VIEWPORT.test(utility)) viewport.push(name);
		else box.push(name);
	}
	return { box: box.join(' '), viewport: viewport.join(' '), content: content.join(' ') };
}
