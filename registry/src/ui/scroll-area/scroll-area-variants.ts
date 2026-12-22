import { tv } from '@registry/lib/utils';

/**
 * A region that scrolls on its own: the browser's scrolling, kept, with a thin thumb in the
 * kit's grey drawn over the content, so the page does not shift when it appears. With `fade`,
 * the content thins out at an edge it continues past, so the cut reads as more to come. When it
 * overflows it takes the keyboard's focus, so the arrows scroll it too.
 */
export const scrollAreaVariants = tv({
	slots: {
		// The box: sizing, corners and surface. A column, so a height on it holds the viewport.
		root: 'flex min-h-0 min-w-0 flex-col',
		viewport:
			'min-h-0 min-w-0 flex-1 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset focus-visible:mask-none',
		// At least the scroller's height, so a layout on it can centre or stretch.
		content: 'min-h-full',
		// The padding holds the thumb off the edge, with more at the ends to clear a rounded corner.
		scrollbar: [
			'z-1 flex p-0.5 data-[orientation=vertical]:py-1 data-[orientation=horizontal]:px-1 touch:data-[orientation=vertical]:py-1.5 touch:data-[orientation=horizontal]:px-1.5 transition-opacity duration-150 motion-reduce:transition-none',
			'data-[orientation=vertical]:w-2.5 touch:data-[orientation=vertical]:w-3',
			'data-[orientation=horizontal]:h-2.5 touch:data-[orientation=horizontal]:h-3'
		],
		thumb: [
			'rounded-full bg-ink/22 transition-colors duration-150',
			'hover:bg-ink/40 data-dragging:bg-ink/40'
		]
	},
	variants: {
		// Each edge fades over what is left to scroll toward it, up to 1.5rem (theme.css). Where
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
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-start:min(var(--scroll-area-overflow-x-start),1.5rem)]',
					'not-supports-[animation-timeline:scroll()]:[--scroll-fade-end:min(var(--scroll-area-overflow-x-end),1.5rem)]'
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
