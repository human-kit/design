import { reducedMotion, springEasing } from '@registry/lib/motion';
import { timelineOf } from './parts';

/** Pixels a day takes, read from the header: what a change of scale changes. */
function dayWidth(chart: HTMLElement, scale: string | undefined) {
	const [first, second] = chart.querySelectorAll<HTMLElement>('[data-gantt-unit]');
	if (!second) return undefined;
	const width = parseFloat(first.style.width);
	if (scale === 'hour') return width * 24;
	const days =
		(Date.parse(second.dataset.ganttUnit!) - Date.parse(first.dataset.ganttUnit!)) / 864e5;
	return days ? width / days : undefined;
}

const clamp = (value: number) => Math.min(1.7, Math.max(0.7, value));

/**
 * A change of scale keeps its point: the one under the fingers of a pinch, or the middle of the
 * view. The new scale starts at the size of the old one about that point and settles.
 */
export function zoom(step: (direction: 1 | -1) => void) {
	return (chart: HTMLElement) => {
		const root = chart.closest<HTMLElement>('[data-gantt-root]');
		if (!root) return;
		let scale = root.dataset.scale;
		let width = dayWidth(chart, scale);
		// Where the last pinch or wheel was, in the page.
		let point: { x: number; at: number } | undefined;
		let stretched = 1;

		const middle = () => {
			const box = chart.getBoundingClientRect();
			const names = chart.querySelector<HTMLElement>('[data-gantt-label-header]')!.offsetWidth;
			return box.x + names + (box.width - names) / 2;
		};
		const origins = (x: number) =>
			timelineOf(chart).map((part) => [part, x - part.getBoundingClientRect().x] as const);

		const changed = () => {
			const next = root.dataset.scale;
			if (next === scale) return;
			scale = next;
			const before = width;
			width = dayWidth(chart, scale);
			if (!before || !width) return;
			const aimed = point && performance.now() - point.at < 600 ? point.x : undefined;
			const x = aimed ?? middle();
			// The primitive holds the middle: the difference takes a pinched point back.
			if (aimed !== undefined) chart.scrollLeft += (aimed - middle()) * (width / before - 1);
			const from = clamp((before / width) * stretched);
			stretched = 1;
			if (reducedMotion()) return;
			const timing = springEasing('default');
			for (const [part, origin] of origins(x)) {
				const transformOrigin = `${origin}px 0`;
				part.animate(
					[
						{ transform: `scaleX(${from})`, transformOrigin },
						{ transform: 'none', transformOrigin }
					],
					timing
				);
				part.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
			}
		};
		const observer = new MutationObserver(changed);
		observer.observe(root, { attributes: true, attributeFilter: ['data-scale'] });
		// The header is drawn again as it scrolls: the width follows it.
		const redrawn = new MutationObserver(() => {
			if (root.dataset.scale === scale) width = dayWidth(chart, scale) ?? width;
		});
		redrawn.observe(chart, { subtree: true, childList: true, attributeFilter: ['style'] });

		let pinch: { distance: number; parts: ReturnType<typeof origins>; x: number } | null = null;
		const apart = ([a, b]: TouchList | Touch[]) =>
			Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
		const start = (event: TouchEvent) => {
			if (event.touches.length !== 2) return;
			const x = (event.touches[0].clientX + event.touches[1].clientX) / 2;
			pinch = { distance: apart(event.touches), parts: origins(x), x };
		};
		const move = (event: TouchEvent) => {
			if (!pinch || event.touches.length !== 2) return;
			event.preventDefault();
			stretched = clamp(apart(event.touches) / pinch.distance);
			for (const [part, origin] of pinch.parts) {
				part.style.transformOrigin = `${origin}px 0`;
				part.style.transform = `scaleX(${stretched})`;
			}
		};
		const end = (event: TouchEvent) => {
			if (!pinch || event.touches.length >= 2) return;
			const { parts, x } = pinch;
			pinch = null;
			const release = () => {
				for (const [part] of parts) part.style.transform = part.style.transformOrigin = '';
			};
			if (stretched > 1.2 || stretched < 0.83) {
				const before = scale;
				point = { x, at: performance.now() };
				release();
				step(stretched > 1 ? 1 : -1);
				// At the last scale there is nowhere to go: it falls back.
				requestAnimationFrame(() => root.dataset.scale === before && back(parts, release));
			} else back(parts, release);
		};
		const back = (parts: ReturnType<typeof origins>, release: () => void) => {
			const from = stretched;
			stretched = 1;
			release();
			if (from === 1 || reducedMotion()) return;
			for (const [part, origin] of parts) {
				const transformOrigin = `${origin}px 0`;
				part.animate(
					[
						{ transform: `scaleX(${from})`, transformOrigin },
						{ transform: 'none', transformOrigin }
					],
					springEasing('snappy')
				);
			}
		};
		// A trackpad pinches as a wheel with the control key.
		let turned = 0;
		const wheel = (event: WheelEvent) => {
			if (!event.ctrlKey) return;
			event.preventDefault();
			turned += event.deltaY;
			if (Math.abs(turned) < 30) return;
			point = { x: event.clientX, at: performance.now() };
			step(turned < 0 ? 1 : -1);
			turned = 0;
		};

		chart.addEventListener('touchstart', start, { passive: true });
		chart.addEventListener('touchmove', move, { passive: false });
		chart.addEventListener('touchend', end);
		chart.addEventListener('touchcancel', end);
		chart.addEventListener('wheel', wheel, { passive: false });
		return () => {
			observer.disconnect();
			redrawn.disconnect();
			chart.removeEventListener('touchstart', start);
			chart.removeEventListener('touchmove', move);
			chart.removeEventListener('touchend', end);
			chart.removeEventListener('touchcancel', end);
			chart.removeEventListener('wheel', wheel);
		};
	};
}
