import { reducedMotion, springEasing } from '@registry/lib/motion';

// How close a view looks: going down zooms into a day, going up back out of it.
const DEPTH: Record<string, number> = { month: 0, week: 1, day: 2 };

const HOST = '[data-scheduler-host]';
const shownHost = (root: HTMLElement) =>
	Array.from(root.querySelectorAll<HTMLElement>(HOST)).find(
		(node) => node.offsetHeight && !node.closest('[data-scheduler-peek]')
	);

/** The box of a day in a view, if it draws one. */
function dayBox(host: HTMLElement, date: string | undefined) {
	const node =
		date &&
		host.querySelector(`[data-scheduler-day="${date}"], [data-scheduler-column-header="${date}"]`);
	const box = node ? node.getBoundingClientRect() : undefined;
	return box?.width ? box : undefined;
}

// A picture of a view as it stands, to play its exit after the new one is drawn.
function copy(host: HTMLElement) {
	const clone = host.cloneNode(true) as HTMLElement;
	for (const node of clone.querySelectorAll('[data-scheduler-peek]')) node.remove();
	for (const node of clone.querySelectorAll('*')) {
		for (const name of ['id', 'tabindex', 'role', 'data-scheduler-event', 'data-scheduler-day']) {
			node.removeAttribute(name);
		}
	}
	clone.removeAttribute('data-scheduler-host');
	clone.setAttribute('data-scheduler-ghost', '');
	clone.setAttribute('inert', '');
	clone.setAttribute('aria-hidden', 'true');
	const scrolls = Array.from(host.querySelectorAll('[data-scheduler-time-grid]'), (node) => [
		node.scrollTop,
		node.scrollLeft
	]);
	return { clone, scrolls };
}

/**
 * Takes the picture of the view that is about to go, and gives back what plays the zoom once
 * the next one is drawn. The day touched is where it grows from and where it goes back to.
 */
export function zoomFrom(
	root: HTMLElement,
	from: string,
	to: string,
	date: string | undefined,
	touched: DOMRect | undefined
) {
	const host = shownHost(root);
	if (!host || reducedMotion()) return undefined;
	const box = host.getBoundingClientRect();
	const origin = root.getBoundingClientRect();
	const place = { top: box.top - origin.top, left: box.left - origin.left };
	const sibling = !(from in DEPTH) || !(to in DEPTH);
	const inward = !sibling && DEPTH[to] > DEPTH[from];
	const leaving = dayBox(host, date);
	const { clone, scrolls } = copy(host);

	return () => {
		for (const node of root.querySelectorAll(':scope > [data-scheduler-ghost]')) node.remove();
		const next = shownHost(root);
		if (!next) return;
		for (const animation of next.getAnimations()) animation.cancel();
		const nextBox = next.getBoundingClientRect();
		Object.assign(clone.style, {
			position: 'absolute',
			top: `${place.top}px`,
			left: `${place.left}px`,
			width: `${box.width}px`,
			height: `${box.height}px`,
			margin: '0',
			background: 'var(--surface)'
		});
		root.append(clone);
		clone.querySelectorAll('[data-scheduler-time-grid]').forEach((node, index) => {
			[node.scrollTop, node.scrollLeft] = scrolls[index];
		});

		// Inward it opens from the day in the view left; outward it closes onto it in the new one.
		const day = inward ? (touched ?? leaving) : dayBox(next, date);
		const frame = inward ? box : nextBox;
		const at = day ?? new DOMRect(frame.x + frame.width / 2, frame.y + frame.height / 3, 0, 0);
		const centre = `${at.x + at.width / 2 - frame.x}px ${at.y + at.height / 2 - frame.y}px`;
		const edge = (value: number) => `${Math.max(0, value)}px`;
		const hole = `inset(${edge(at.y - frame.y)} ${edge(frame.right - at.right)} ${edge(frame.bottom - at.bottom)} ${edge(at.x - frame.x)} round 8px)`;
		const open = 'inset(0px 0px 0px 0px round 0px)';
		const timing = springEasing('default');
		const fade = {
			duration: timing.duration * 0.45,
			easing: 'ease-out',
			fill: 'forwards' as const
		};
		const over = (node: HTMLElement, layer: number) => {
			node.style.zIndex = String(layer);
		};

		let last: Animation;
		if (sibling) {
			over(clone, 4);
			clone.animate([{ opacity: 1 }, { opacity: 0 }], fade);
			last = next.animate([{ opacity: 0, translate: '0 8px' }, {}], timing);
		} else if (inward) {
			over(clone, 4);
			over(next, 5);
			next.style.background = 'var(--surface)';
			clone.style.transformOrigin = centre;
			clone.animate([{ transform: 'none' }, { transform: 'scale(1.2)' }], {
				...timing,
				fill: 'forwards'
			});
			clone.animate([{ opacity: 1 }, { opacity: 0 }], { ...fade, duration: timing.duration });
			next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: 'ease-out' });
			last = next.animate(
				[
					{ clipPath: hole, transform: 'scale(0.95)', transformOrigin: centre },
					{ clipPath: open, transform: 'none', transformOrigin: centre }
				],
				timing
			);
		} else {
			over(clone, 5);
			clone.animate([{ clipPath: open }, { clipPath: hole }], { ...timing, fill: 'forwards' });
			clone.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], {
				duration: timing.duration * 0.7,
				easing: 'ease-out',
				fill: 'forwards'
			});
			last = next.animate(
				[
					{ transform: 'scale(1.2)', transformOrigin: centre },
					{ transform: 'none', transformOrigin: centre }
				],
				timing
			);
		}
		const done = () => {
			clone.remove();
			next.style.zIndex = '';
			next.style.background = '';
		};
		last.finished.then(done, done);
	};
}
