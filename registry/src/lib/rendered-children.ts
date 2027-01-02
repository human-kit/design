/**
 * The boxes that `parent` lays out: its element children, and in place of one with no box of its
 * own (`display: contents`) what that one holds. A line of tabs and a set of toggles stand in such
 * a box, thus whoever measures a bar or a scroller by its children must look through it: it is
 * 0px wide and no `ResizeObserver` hears from it.
 */
export function renderedChildren(parent: Element): HTMLElement[] {
	return (Array.from(parent.children) as HTMLElement[]).flatMap((child) =>
		getComputedStyle(child).display === 'contents' ? renderedChildren(child) : [child]
	);
}
