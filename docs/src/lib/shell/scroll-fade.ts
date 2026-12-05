import type { Action } from 'svelte/action';

// The stretch of scroll each edge fades over, the `animation-range` in app.css.
const EDGE = 16;

/**
 * Sets `--fade-top` and `--fade-bottom` on a scroller from 0 to 1 over the last 16px of scroll
 * toward that edge, as the scroll-driven animation in app.css does: the fade thins out with the
 * scroll and is 0 exactly at the edge, never switching off in one step. The `.scroll-fade-edge`
 * overlays in app.css read them. Only where CSS cannot drive them from the scroll (app.css), as
 * the script runs after the first paint. It runs on scroll, on resize and when the content
 * changes height without a scroll (a group folding).
 */
export const scrollFade: Action = (node) => {
	if (CSS.supports('animation-timeline: scroll()')) return;
	const update = () => {
		const max = node.scrollHeight - node.clientHeight;
		const top = Math.min(Math.max(node.scrollTop, 0) / EDGE, 1);
		const bottom = Math.min(Math.max(max - node.scrollTop, 0) / EDGE, 1);
		node.style.setProperty('--fade-top', String(top));
		node.style.setProperty('--fade-bottom', String(bottom));
	};

	update();
	node.addEventListener('scroll', update, { passive: true });
	const resize = new ResizeObserver(update);
	resize.observe(node);
	const mutation = new MutationObserver(update);
	mutation.observe(node, { childList: true, subtree: true, attributes: true });

	return {
		destroy() {
			node.removeEventListener('scroll', update);
			resize.disconnect();
			mutation.disconnect();
		}
	};
};
