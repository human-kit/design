import { renderedChildren } from '@registry/lib/rendered-children';

/**
 * Marks a box that scrolls with `data-fits` while it holds all it has, for `scroll-blur-y` and the
 * `scroll-fade-*` utilities. A box that stops overflowing keeps what its scroll timeline drove, in
 * Chrome, so the ends of a filtered list would stay faded, and CSS cannot ask a box about itself in
 * every browser. Read when a size changes, never on a scroll.
 */
export function markFits(node: HTMLElement) {
	// A write that changes nothing is none: the attribute is toggled on a turn only.
	const resize = new ResizeObserver(() =>
		node.toggleAttribute(
			'data-fits',
			node.scrollHeight - node.clientHeight <= 1 && node.scrollWidth - node.clientWidth <= 1
		)
	);
	const watch = () => {
		resize.disconnect();
		resize.observe(node);
		for (const child of renderedChildren(node)) resize.observe(child);
	};
	const mutation = new MutationObserver(watch);
	mutation.observe(node, { childList: true });
	watch();

	return () => {
		resize.disconnect();
		mutation.disconnect();
	};
}
