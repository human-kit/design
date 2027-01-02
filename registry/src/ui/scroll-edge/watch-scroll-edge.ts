import { renderedChildren } from '@registry/lib/rendered-children';
import type { ScrollEdgePosition, ScrollEdgeSide } from './scroll-edge-variants';

/**
 * Says whether the content goes on past one edge of what scrolls around `node`. It reports when the
 * content or the box changes size, with the box's own length along that edge; the caller keeps a
 * boolean and that length, so nothing is drawn until one turns.
 *
 * With `follow`, it also reads the scroll, for the browsers that cannot drive the effect from it in
 * CSS. Without, it only says whether there is anything to scroll: Chrome leaves the animations of a
 * box that stops overflowing where they were, and the edge of a filtered list would stay drawn.
 */
export function watchScrollEdge(
	node: HTMLElement,
	side: ScrollEdgeSide,
	position: ScrollEdgePosition,
	report: (more: boolean, room: number) => void,
	follow: boolean
) {
	const horizontal = side === 'left' || side === 'right';
	const page = document.scrollingElement ?? document.documentElement;
	const scroller = position === 'fixed' ? page : scrollerOf(node, horizontal, page);
	const target: EventTarget = scroller === page ? window : scroller;

	const update = () => {
		const room = horizontal ? scroller.clientWidth : scroller.clientHeight;
		const total = horizontal ? scroller.scrollWidth : scroller.scrollHeight;
		if (!follow) return report(total > room, room);
		const offset = Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop);
		let start = side === 'top' || side === 'left';
		// The start of a sideways scroll is its right edge in a right-to-left page.
		if (horizontal && getComputedStyle(scroller).direction === 'rtl') start = !start;
		report(start ? offset > 1 : offset + room < total - 1, room);
	};

	const resize = new ResizeObserver(update);
	const observe = () => {
		resize.disconnect();
		const box = scroller === page ? document.body : scroller;
		resize.observe(box);
		for (const child of renderedChildren(box)) resize.observe(child);
		update();
	};
	const mutation = new MutationObserver(observe);
	mutation.observe(scroller === page ? document.body : scroller, { childList: true });
	observe();
	if (follow) target.addEventListener('scroll', update, { passive: true });

	return () => {
		target.removeEventListener('scroll', update);
		resize.disconnect();
		mutation.disconnect();
	};
}

/** The nearest box that scrolls around `node`, as CSS `scroll(nearest)` finds it. */
function scrollerOf(node: HTMLElement, horizontal: boolean, page: Element) {
	for (let box = node.parentElement; box && box !== document.body; box = box.parentElement) {
		const style = getComputedStyle(box);
		const overflow = horizontal ? style.overflowX : style.overflowY;
		if (overflow !== 'visible' && overflow !== 'clip') return box === page ? page : box;
	}
	return page;
}

// What each edge asks of the boxes it stands in.
const asked = new WeakMap<Element, Map<Element, string>>();

function write(node: Element, edge: Element, tokens: string) {
	const edges = asked.get(node) ?? new Map<Element, string>();
	asked.set(node, edges);
	if (tokens) edges.set(edge, tokens);
	else edges.delete(edge);
	const all = [...new Set([...edges.values()].join(' ').split(' '))].join(' ').trim();
	if (all) node.setAttribute('data-edge-holder', all);
	else node.removeAttribute('data-edge-holder');
}

/**
 * Writes on the box around an edge, and on what scrolls, what the theme does to them
 * (`data-edge-holder`). A selector with `:has()` would say it from CSS, and make the browser
 * look up every ancestor for each change below: a long dialog opened visibly slower with it.
 */
export function markHolder(edge: Element, holder: string[], scroller: string[]) {
	const box = edge.parentElement;
	if (!box) return;
	// A Scroll Area's edges stand in its content, and its viewport is what scrolls.
	const scrolls = box.matches('[data-scroll-area-content]') ? box.parentElement! : box;
	const parts: [Element, string[]][] =
		scrolls === box
			? [[box, [...holder, ...scroller]]]
			: [
					[box, holder],
					[scrolls, scroller]
				];
	for (const [node, tokens] of parts) write(node, edge, tokens.join(' '));
	return () => {
		for (const [node] of parts) write(node, edge, '');
	};
}
