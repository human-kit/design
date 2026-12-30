/**
 * Titles and the column of names: a long bar's title stays in view beside the names while the bar
 * goes under them, and the title beside a narrow bar leaves with its bar instead of showing cut.
 * Today's pill stays whole beside its line, and goes once the line is out of view.
 */
export function titles(chart: HTMLElement) {
	let frame = 0;
	let gliding = false;
	// A change of scale glides: what was measured on the way is measured again where it lands.
	const settle = () => {
		const running = chart.getAnimations({ subtree: true });
		if (gliding || !running.length) return;
		gliding = true;
		void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
			gliding = false;
			later();
		});
	};
	const place = () => {
		frame = 0;
		settle();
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
				// What it had while the title was inside a wider bar would carry it away.
				title.style.translate = title.style.maxWidth = '';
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
		placeNow(edge, rtl);
	};
	const placeNow = (edge: number, rtl: boolean) => {
		const line = chart.querySelector<HTMLElement>('[data-gantt-now]');
		const pill = chart.querySelector<HTMLElement>('[data-gantt-now-label]');
		if (!pill) return;
		// The primitive draws no line once it is scrolled under the names.
		if (!line) return void (pill.style.visibility = 'hidden');
		const { left, right } = chart.getBoundingClientRect();
		const [from, to] = rtl ? [left, edge] : [edge, right];
		// From its place in the body, which no animation of the line moves.
		const at = (line.offsetParent ?? chart).getBoundingClientRect().left + line.offsetLeft;
		pill.style.visibility = at < from || at > to ? 'hidden' : '';
		const half = pill.offsetWidth / 2;
		const inside = Math.max(from + half, Math.min(at, to - half));
		// The second length is the variants' own drop onto the header's edge, which this replaces.
		pill.style.translate = inside === at ? '' : `${inside - at}px 50%`;
	};
	const later = () => (frame ||= requestAnimationFrame(place));
	const drawn = new MutationObserver((records) => {
		// Of the styles, only a bar's and the line's matter: the ones written here would loop.
		const moved = records.some(
			({ attributeName, target }) =>
				attributeName !== 'style' ||
				(target as Element).matches('[data-gantt-bar], [data-gantt-now]')
		);
		if (moved) later();
	});
	drawn.observe(chart, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['data-folded', 'aria-expanded', 'style']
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
