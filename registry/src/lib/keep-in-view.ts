/**
 * For a row that scrolls sideways in its own box, as segmented controls and line tabs do on a
 * phone: keeps the chosen option in view, moving the row and never the page, and marks the row
 * with `data-fits` while it has nothing to scroll, so its styles stop clipping focus halos then.
 * Returns the cleanup.
 */
export function keepInView(row: HTMLElement, report?: (fits: boolean) => void) {
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	// Where scroll-driven animations are missing, the two fade lengths are set from here.
	const drivesFade = !CSS.supports('animation-timeline: scroll()');
	let frame = 0;
	let placed = false;

	const fade = () => {
		if (!drivesFade) return;
		const at = Math.abs(row.scrollLeft);
		const rest = row.scrollWidth - row.clientWidth - at;
		row.style.setProperty('--scroll-fade-start', `${Math.min(Math.max(at, 0), 12)}px`);
		row.style.setProperty('--scroll-fade-end', `${Math.min(Math.max(rest, 0), 12)}px`);
	};

	const measure = () => {
		frame = 0;
		const fits = row.scrollWidth - row.clientWidth <= 1;
		row.toggleAttribute('data-fits', fits);
		report?.(fits);
		fade();

		const chosen = row.querySelector('[aria-selected="true"], [data-selected]');
		if (fits || !chosen) return;
		const box = row.getBoundingClientRect();
		const option = chosen.getBoundingClientRect();
		// Room beside it, so the next one shows there is more.
		const room = Math.min(32, Math.max((box.width - option.width) / 2, 0));
		const before = option.left - (box.left + room);
		const after = option.right - (box.right - room);
		const left = before < 0 ? before : after > 0 ? after : 0;
		// The first time it is already there; later the row travels to it.
		if (left) row.scrollBy({ left, behavior: placed && !calm.matches ? 'smooth' : 'instant' });
		placed = true;
	};
	const schedule = () => {
		if (frame === 0) frame = requestAnimationFrame(measure);
	};

	schedule();
	const picks = new MutationObserver(schedule);
	picks.observe(row, {
		subtree: true,
		childList: true,
		attributeFilter: ['aria-selected', 'data-selected']
	});
	const sizes = new ResizeObserver(schedule);
	sizes.observe(row);
	row.addEventListener('scroll', fade, { passive: true });
	return () => {
		cancelAnimationFrame(frame);
		picks.disconnect();
		sizes.disconnect();
		row.removeEventListener('scroll', fade);
	};
}
