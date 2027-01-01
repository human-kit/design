/**
 * Keeps the current page's link in sight in the sidebar's scroller. A reload goes back to where
 * the rail was (sessionStorage), or centres the link when that place would hide it; a new page
 * brings its link into view only when it is out of it.
 */

/** The rail's scroll, kept for the tab: a reload lands where you were. `placeSidebar` spells it out. */
export const SIDEBAR_SCROLL_KEY = 'docs:sidebar-scroll';

/**
 * Places the scroller around `nav` on load. Self-contained (globals only, no imports, no outer
 * names): its source also runs inline in the prerendered page, right after the nav, so the first
 * paint already shows the link. `remember` restores the kept place; without it the link is only
 * centred when out of view. True once the link is in view; false while there is nothing to measure
 * (a hidden rail, a drawer still opening), for the caller to try again.
 */
export function placeSidebar(nav: HTMLElement, remember: boolean): boolean {
	let scroller = nav.parentElement;
	while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY))
		scroller = scroller.parentElement;
	const link = nav.querySelector<HTMLElement>('[aria-current=page]');
	// No current link (a page outside the list): nothing to place, and nothing to wait for.
	if (!scroller || !link) return true;
	if (remember) {
		let kept: string | null = null;
		try {
			kept = sessionStorage.getItem('docs:sidebar-scroll');
		} catch {
			// Storage blocked: centring below still finds the link.
		}
		if (kept !== null && Number.isFinite(+kept))
			scroller.scrollTo({ top: +kept, behavior: 'instant' });
	}
	// The edges hide what sits under them, and the scroll padding says how far: a link there does
	// not count as in view.
	const style = getComputedStyle(scroller);
	const above = parseFloat(style.scrollPaddingTop) || 0;
	const below = parseFloat(style.scrollPaddingBottom) || 0;
	const inView = (top: number, bottom: number) => {
		const outer = scroller.getBoundingClientRect();
		const rect = link.getBoundingClientRect();
		return rect.height > 0 && rect.top >= outer.top + top && rect.bottom <= outer.bottom - bottom;
	};
	if (link.getBoundingClientRect().height === 0) return false;
	if (!inView(above, below)) {
		const outer = scroller.getBoundingClientRect();
		const rect = link.getBoundingClientRect();
		const centre = rect.top - outer.top - (outer.height - rect.height) / 2;
		scroller.scrollTo({ top: scroller.scrollTop + centre, behavior: 'instant' });
	}
	// The last links cannot clear the bottom fade, the scroll ends first: in the rail is enough.
	return inView(0, 0);
}

/** The inline form of `placeSidebar`, run against the element just before the script. */
export const placeSidebarScript = (remember: boolean) =>
	`<script>(${placeSidebar.toString()})(document.currentScript.previousElementSibling,${remember})</script>`;

/** The nearest scrolling ancestor, the rail or the drawer's body. */
export function scrollerOf(node: HTMLElement) {
	let scroller = node.parentElement;
	while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY))
		scroller = scroller.parentElement;
	return scroller;
}

/**
 * Brings the current link into view after a client navigation, moving the scroller the least it
 * can (block: nearest). A link already in view moves nothing.
 */
export function revealCurrent(nav: HTMLElement) {
	const scroller = scrollerOf(nav);
	const link = nav.querySelector<HTMLElement>('[aria-current=page]');
	if (!scroller || !link) return;
	const outer = scroller.getBoundingClientRect();
	const rect = link.getBoundingClientRect();
	if (rect.height === 0) return;
	const style = getComputedStyle(scroller);
	const top = outer.top + (parseFloat(style.scrollPaddingTop) || 0);
	const bottom = outer.bottom - (parseFloat(style.scrollPaddingBottom) || 0);
	const delta = rect.top < top ? rect.top - top : rect.bottom > bottom ? rect.bottom - bottom : 0;
	if (delta === 0) return;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	scroller.scrollBy({ top: delta, behavior: reduce ? 'instant' : 'smooth' });
}
