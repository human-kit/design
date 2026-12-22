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
		for (const node of root.querySelectorAll(':scope > [data-scheduler-leaving]')) node.remove();
		const next = shownHost(root);
		if (!next) return;
		for (const animation of next.getAnimations()) animation.cancel();
		const nextBox = next.getBoundingClientRect();
		// The picture grows inside a window of the view's size, never over the toolbar.
		const frame_ = document.createElement('div');
		frame_.setAttribute('data-scheduler-leaving', '');
		frame_.setAttribute('inert', '');
		frame_.style.cssText = `position:absolute;top:${place.top}px;left:${place.left}px;width:${box.width}px;height:${box.height}px;overflow:clip;pointer-events:none;`;
		Object.assign(clone.style, { height: '100%', margin: '0', background: 'var(--surface)' });
		frame_.append(clone);
		root.append(frame_);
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
		// Grown about the day, cut back to the view's own box.
		const scale = 1.16;
		const [ox, oy] = [at.x + at.width / 2 - frame.x, at.y + at.height / 2 - frame.y];
		const cut = (value: number) => `${Math.max(0, value * (1 - 1 / scale))}px`;
		const within = `inset(${cut(oy)} ${cut(frame.width - ox)} ${cut(frame.height - oy)} ${cut(ox)})`;
		const over = (node: HTMLElement, layer: number) => {
			node.style.zIndex = String(layer);
		};

		let last: Animation;
		if (sibling) {
			over(frame_, 4);
			clone.animate([{ opacity: 1 }, { opacity: 0 }], fade);
			last = next.animate([{ opacity: 0, translate: '0 8px' }, {}], timing);
		} else if (inward) {
			over(frame_, 4);
			over(next, 5);
			next.style.background = 'var(--surface)';
			clone.style.transformOrigin = centre;
			clone.animate([{ transform: 'none' }, { transform: `scale(${scale})` }], {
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
			over(frame_, 5);
			// It shrinks into the day as it closes, and is gone before it could read as a ghost.
			clone.style.transformOrigin = centre;
			clone.animate(
				[
					{ clipPath: open, transform: 'none' },
					{ clipPath: hole, transform: 'scale(0.9)' }
				],
				{ ...timing, fill: 'forwards' }
			);
			clone.animate([{ opacity: 1 }, { opacity: 0 }], { ...fade, duration: timing.duration * 0.4 });
			last = next.animate(
				[
					{ transform: `scale(${scale})`, transformOrigin: centre, clipPath: within },
					{ transform: 'none', transformOrigin: centre, clipPath: 'inset(0px 0px 0px 0px)' }
				],
				timing
			);
		}
		const done = () => {
			frame_.remove();
			next.style.zIndex = '';
			next.style.background = '';
		};
		last.finished.then(done, done);
	};
}
