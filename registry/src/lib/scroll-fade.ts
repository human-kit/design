/**
 * Marks a scroller that holds more than it shows, for `data-overflows:scroll-fade-y`. The kit's
 * fade is an animation on the scroll, and one with nothing to scroll still reads as running:
 * whatever waits for a panel to come to rest would wait for good.
 */
export function markOverflow(node: HTMLElement) {
	const mark = () =>
		node.toggleAttribute('data-overflows', node.scrollHeight > node.clientHeight + 1);
	// Its own box, and its rows: a list of a set height gains rows without changing size.
	const box = new ResizeObserver(mark);
	box.observe(node);
	const rows = new MutationObserver(mark);
	rows.observe(node, {
		childList: true,
		subtree: true,
		characterData: true,
		// A virtual list says how long it is in the style of what it holds.
		attributeFilter: ['style']
	});
	return () => {
		box.disconnect();
		rows.disconnect();
	};
}
