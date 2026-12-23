import { reducedMotion, springEasing } from '@registry/lib/motion';

const ROW = '[data-gantt-row]';

/**
 * A group that opens unrolls its tasks from under itself, and the rows after it slide down with
 * them; closing is the way back. Only a toggle moves the rows: scrolling draws them in place.
 */
export function rows(chart: HTMLElement) {
	const places = new Map<HTMLElement, { top: number; height: number }>();
	const body = () => chart.querySelector<HTMLElement>('[data-gantt-body]')!;
	const read = () => {
		places.clear();
		for (const row of body().querySelectorAll<HTMLElement>(ROW)) {
			places.set(row, { top: row.offsetTop, height: row.offsetHeight });
		}
	};

	const observer = new MutationObserver((records) => {
		const toggled = records.find((record) => record.attributeName === 'aria-expanded')?.target as
			HTMLElement | undefined;
		if (!toggled || reducedMotion()) return read();
		const open = toggled.getAttribute('aria-expanded') === 'true';
		const under = toggled.offsetTop + toggled.offsetHeight;
		const now = Array.from(body().querySelectorAll<HTMLElement>(ROW));
		const fresh = now.filter((row) => !places.has(row));
		const gone = records
			.flatMap((record) => Array.from(record.removedNodes))
			.filter((node): node is HTMLElement => places.has(node as HTMLElement));
		const moved = open ? fresh : gone;
		// A row that is gone has no size left to read.
		const run = moved.reduce((sum, row) => sum + (places.get(row)?.height ?? row.offsetHeight), 0);
		const timing = springEasing('default');

		// A task never shows above the foot of its group: it comes out from under it.
		const shut = (top: number) => ({
			translate: `0 ${-run}px`,
			clipPath: `inset(${Math.max(0, under - (top - run))}px 0 0 0)`
		});
		const out = { translate: '0 0', clipPath: 'inset(0px 0 0 0)' };

		if (open) for (const row of fresh) row.animate([shut(row.offsetTop), out], timing);
		else {
			for (const row of gone) {
				const ghost = row.cloneNode(true) as HTMLElement;
				ghost.removeAttribute('data-gantt-row');
				ghost.setAttribute('data-gantt-leaving', '');
				ghost.setAttribute('aria-hidden', 'true');
				ghost.setAttribute('inert', '');
				body().append(ghost);
				const leave = ghost.animate([out, shut(places.get(row)!.top)], {
					...timing,
					fill: 'forwards'
				});
				leave.finished.then(
					() => ghost.remove(),
					() => ghost.remove()
				);
			}
		}
		for (const row of now) {
			const before = places.get(row)?.top;
			if (before === undefined || before === row.offsetTop) continue;
			row.animate([{ translate: `0 ${before - row.offsetTop}px` }, { translate: '0 0' }], timing);
		}
		// The links are drawn anew where the rows will be.
		chart
			.querySelector('[data-gantt-links]')
			?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], {
				duration: timing.duration,
				easing: 'ease-out'
			});
		read();
	});

	read();
	observer.observe(body(), {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ['aria-expanded', 'style']
	});
	return () => observer.disconnect();
}
