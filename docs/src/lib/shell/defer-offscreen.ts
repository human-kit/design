import type { Action } from 'svelte/action';

/**
 * Lets the browser skip a block while it is far from view: `content-visibility: auto`, so a page
 * of heavy demos styles, lays out and paints only the ones near the screen as it scrolls.
 *
 * Set once the page has hydrated and settled, with the block held at the height it has then: the
 * scrollbar and the page keep their length, and nothing moves. A block that has been drawn keeps
 * its last height (`auto`). The server's markup and a page without scripts are untouched.
 *
 * The block becomes a container for its layout and its paint: whatever overflows it is clipped,
 * and a `position: fixed` inside it would be placed in it. The demo's block already clips, and
 * the kit's overlays render in a portal, under the body.
 */
export const deferOffscreen: Action = (node) => {
	if (typeof CSS === 'undefined' || !CSS.supports('content-visibility', 'auto')) return;
	// WebKit leaves a scroll timeline inside a skipped block behind: its edges would never show.
	if (node.querySelector('[data-scroll-edge]')) return;
	// Two frames: the demos' own first measures (a table fitting its columns, a demo holding its
	// tallest height) have run, so the height taken is the one the block keeps.
	let frame = requestAnimationFrame(() => {
		frame = requestAnimationFrame(() => {
			const style = getComputedStyle(node);
			// The intrinsic size is the content box's: the padding and the border come on top of it.
			const edges =
				parseFloat(style.paddingTop) +
				parseFloat(style.paddingBottom) +
				parseFloat(style.borderTopWidth) +
				parseFloat(style.borderBottomWidth);
			const height = node.getBoundingClientRect().height - edges;
			node.style.setProperty('contain-intrinsic-block-size', `auto ${height}px`);
			node.style.setProperty('content-visibility', 'auto');
		});
	});
	return {
		destroy() {
			cancelAnimationFrame(frame);
		}
	};
};
