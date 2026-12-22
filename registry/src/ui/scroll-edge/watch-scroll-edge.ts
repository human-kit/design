import type { ScrollEdgePosition, ScrollEdgeSide } from './scroll-edge-variants';

/**
 * Says whether the content goes on past one edge of what scrolls around `node`. It reports when the
 * content or the box changes size; the caller keeps a boolean, so nothing is drawn until the answer
 * turns.
 *
 * With `follow`, it also reads the scroll, for the browsers that cannot drive the effect from it in
 * CSS. Without, it only says whether there is anything to scroll: Chrome leaves the animations of a
 * box that stops overflowing where they were, and the edge of a filtered list would stay drawn.
 */
export function watchScrollEdge(
	node: HTMLElement,
	side: ScrollEdgeSide,
	position: ScrollEdgePosition,
	report: (more: boolean) => void,
	follow: boolean
) {
	const horizontal = side === 'left' || side === 'right';
	const page = document.scrollingElement ?? document.documentElement;
	const scroller = position === 'fixed' ? page : scrollerOf(node, horizontal, page);
	const target: EventTarget = scroller === page ? window : scroller;

	const update = () => {
		const room = horizontal ? scroller.clientWidth : scroller.clientHeight;
		const total = horizontal ? scroller.scrollWidth : scroller.scrollHeight;
		if (!follow) return report(total > room);
		const offset = Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop);
		let start = side === 'top' || side === 'left';
		// The start of a sideways scroll is its right edge in a right-to-left page.
		if (horizontal && getComputedStyle(scroller).direction === 'rtl') start = !start;
		report(start ? offset > 1 : offset + room < total - 1);
	};

	const resize = new ResizeObserver(update);
	const observe = () => {
		resize.disconnect();
		const box = scroller === page ? document.body : scroller;
		resize.observe(box);
		for (const child of box.children) resize.observe(child);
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
