/**
 * For a row that scrolls sideways with no scrollbar: marks the sides that have more past them
 * (`data-cut-start`, `data-cut-end`), for their fade, and lets a mouse wheel scroll it.
 */
export function cutRow(node: HTMLElement) {
	const isRtl = () => getComputedStyle(node).direction === 'rtl';
	let frame = 0;

	function measure() {
		const max = node.scrollWidth - node.clientWidth;
		// Negative in a right-to-left row.
		const at = Math.abs(node.scrollLeft);
		node.toggleAttribute('data-cut-start', at > 1);
		node.toggleAttribute('data-cut-end', at < max - 1);
	}

	function later() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(measure);
	}

	function onWheel(event: WheelEvent) {
		// A sideways swipe scrolls on its own, and Ctrl zooms.
		if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
		const before = node.scrollLeft;
		const line = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
		node.scrollLeft += event.deltaY * line * (isRtl() ? -1 : 1);
		// At either end the wheel goes on to scroll the page.
		if (node.scrollLeft !== before) event.preventDefault();
	}

	node.addEventListener('scroll', later, { passive: true });
	node.addEventListener('wheel', onWheel, { passive: false });
	const resized = new ResizeObserver(later);
	resized.observe(node);
	const changed = new MutationObserver(later);
	changed.observe(node, { childList: true, subtree: true });
	later();

	return () => {
		node.removeEventListener('scroll', later);
		node.removeEventListener('wheel', onWheel);
		resized.disconnect();
		changed.disconnect();
		cancelAnimationFrame(frame);
	};
}
