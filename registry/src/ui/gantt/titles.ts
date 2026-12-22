/**
 * Titles and the column of names: a long bar's title stays in view beside the names while the bar
 * goes under them, and the title beside a narrow bar leaves with its bar instead of showing cut.
 */
export function titles(chart: HTMLElement) {
	let frame = 0;
	const place = () => {
		frame = 0;
		const names = chart.querySelector('[data-gantt-label-header]')?.getBoundingClientRect();
		if (!names) return;
		const rtl = getComputedStyle(chart).direction === 'rtl';
		const edge = rtl ? names.left : names.right;
		for (const bar of chart.querySelectorAll<HTMLElement>('[data-gantt-bar]')) {
			const title = bar.querySelector<HTMLElement>('[data-gantt-bar-title]');
			if (!title) continue;
			const box = bar.getBoundingClientRect();
			// How much of the bar is under the names.
			const under = rtl ? box.right - edge : edge - box.left;
			if (getComputedStyle(title).position === 'absolute') {
				title.style.visibility = under > box.width - 2 ? 'hidden' : '';
				continue;
			}
			// It goes along the bar, in the room the bar has left, and goes when that is too little.
			const inset = Math.max(0, Math.min(under, box.width));
			title.style.translate = inset ? `${rtl ? -inset : inset}px 0` : '';
			title.style.maxWidth = inset ? `${box.width - inset}px` : '';
			title.style.visibility = inset && box.width - inset < 32 ? 'hidden' : '';
		}
		// A month about to leave has no room for its name: a sliver of it would show.
		for (const group of chart.querySelectorAll<HTMLElement>('[data-gantt-group]')) {
			const box = group.getBoundingClientRect();
			const left = rtl ? edge - box.left : box.right - edge;
			group.style.color = left < 100 ? 'transparent' : '';
		}
	};
	const later = () => (frame ||= requestAnimationFrame(place));
	const drawn = new MutationObserver(later);
	drawn.observe(chart, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['data-folded', 'aria-expanded']
	});
	chart.addEventListener('scroll', later, { passive: true });
	const sized = new ResizeObserver(later);
	sized.observe(chart);
	later();
	return () => {
		cancelAnimationFrame(frame);
		drawn.disconnect();
		sized.disconnect();
		chart.removeEventListener('scroll', later);
	};
}
