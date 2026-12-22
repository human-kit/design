import type { ScrollEdgePosition, ScrollEdgeSide } from './scroll-edge-variants';

/**
 * Says whether the content goes on past one edge of what scrolls around `node`, for the browsers
 * that cannot drive the effect from the scroll in CSS. It reports when the content, the box or the
 * scroll changes; the caller keeps a boolean, so a scroll draws nothing until the answer turns.
 */
export function watchScrollEdge(
	node: HTMLElement,
	side: ScrollEdgeSide,
	position: ScrollEdgePosition,
	report: (more: boolean) => void
) {
	const horizontal = side === 'left' || side === 'right';
	const page = document.scrollingElement ?? document.documentElement;
	const scroller = position === 'fixed' ? page : scrollerOf(node, horizontal, page);
	const target: EventTarget = scroller === page ? window : scroller;

	const update = () => {
		const offset = Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop);
		const room = horizontal ? scroller.clientWidth : scroller.clientHeight;
		const total = horizontal ? scroller.scrollWidth : scroller.scrollHeight;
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
	target.addEventListener('scroll', update, { passive: true });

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
