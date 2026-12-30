import { reducedMotion, springAt, springEasing } from '@registry/lib/motion';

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

/** A zoom between two views: `p` goes from the outer one (0) to the inner one (1). */
type Zoom = {
	outer: string;
	inner: string;
	centre: { x: number; y: number };
	hole: [number, number, number, number];
	/** Where it is and how fast, while it plays. */
	read?: () => { value: number; velocity: number } | undefined;
};

// `springTo` cannot name a property of two words for both the style and the animation, and a
// zoom clips: it samples the same spring itself.
const SECONDS = 0.6;

function play(
	layers: [HTMLElement, (p: number) => Keyframe][],
	from: number,
	to: number,
	velocity: number
) {
	const value = (time: number) => to + springAt('default', time, from - to, velocity);
	const steps = Math.round(SECONDS * 60);
	const animations = layers.map(([node, style]) => {
		Object.assign(node.style, style(to));
		return node.animate(
			Array.from({ length: steps + 1 }, (_, i) =>
				style(i === steps ? to : value((SECONDS * i) / steps))
			),
			SECONDS * 1000
		);
	});
	const read = () => {
		if (animations[0].playState !== 'running') return undefined;
		const time = Number(animations[0].currentTime ?? 0) / 1000;
		return { value: value(time), velocity: (value(time + 0.001) - value(time)) / 0.001 };
	};
	return { read, finished: animations[0].finished };
}

const zooms = new WeakMap<HTMLElement, Zoom>();
// Grown about the day, as far as this.
const GROWTH = 0.16;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Both layers are a function of the same `p`, so a zoom turned round half way goes on from
// where it is, with its speed.
function layers({ centre, hole }: Zoom, width: number, height: number) {
	const origin = `${centre.x}px ${centre.y}px`;
	return {
		// The coarser view, grown about the day and cut back to its own box.
		outer: (p: number) => {
			const scale = 1 + GROWTH * p;
			const cut = (value: number) => `${Math.max(0, value * (1 - 1 / scale))}px`;
			return {
				transform: `scale(${scale})`,
				transformOrigin: origin,
				clipPath: `inset(${cut(centre.y)} ${cut(width - centre.x)} ${cut(height - centre.y)} ${cut(centre.x)})`,
				opacity: '1'
			};
		},
		// The finer view, opening out of the day. It is opaque but for the very end, so the two
		// never read one through the other.
		inner: (p: number) => {
			const shut = 1 - clamp(p);
			const [top, right, bottom, left] = hole.map((value) => `${value * shut}px`);
			return {
				transform: `scale(${1 - 0.06 * shut})`,
				transformOrigin: origin,
				clipPath: `inset(${top} ${right} ${bottom} ${left} round ${8 * shut}px)`,
				opacity: String(clamp((p - 0.02) / 0.22))
			};
		}
	};
}

const CLEARED = ['transform', 'transform-origin', 'clip-path', 'opacity', 'z-index', 'background'];
const clear = (node: HTMLElement) => CLEARED.forEach((name) => node.style.removeProperty(name));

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
	// Where the zoom in flight stands, if it is the one being turned round.
	const running = zooms.get(root);
	const flight = running?.read?.();
	for (const animation of host.getAnimations()) animation.cancel();
	clear(host);
	const box = host.getBoundingClientRect();
	const origin = root.getBoundingClientRect();
	const place = { top: box.top - origin.top, left: box.left - origin.left };
	const sibling = !(from in DEPTH) || !(to in DEPTH);
	const inward = !sibling && DEPTH[to] > DEPTH[from];
	const [outer, inner] = inward ? [from, to] : [to, from];
	const reversed = !!flight && running?.outer === outer && running?.inner === inner;
	const leaving = dayBox(host, date);
	const { clone, scrolls } = copy(host);

	return () => {
		for (const node of root.querySelectorAll(':scope > [data-scheduler-leaving]')) node.remove();
		const next = shownHost(root);
		if (!next) return;
		for (const animation of next.getAnimations()) animation.cancel();
		clear(next);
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

		const done = () => {
			frame_.remove();
			clear(next);
		};

		if (sibling) {
			zooms.delete(root);
			frame_.style.zIndex = '4';
			clone.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 160,
				easing: 'ease-out',
				fill: 'forwards'
			});
			next
				.animate([{ opacity: 0, translate: '0 8px' }, {}], springEasing('default'))
				.finished.then(done, done);
			return;
		}

		// Inward it opens from the day in the view left; outward it closes onto it in the new one.
		const frame = inward ? box : nextBox;
		const day = inward ? (touched ?? leaving) : dayBox(next, date);
		const at = day ?? new DOMRect(frame.x + frame.width / 2, frame.y + frame.height / 3, 0, 0);
		const zoom: Zoom = reversed
			? { ...running! }
			: {
					outer,
					inner,
					centre: { x: at.x + at.width / 2 - frame.x, y: at.y + at.height / 2 - frame.y },
					hole: [
						Math.max(0, at.y - frame.y),
						Math.max(0, frame.right - at.right),
						Math.max(0, frame.bottom - at.bottom),
						Math.max(0, at.x - frame.x)
					]
				};
		zooms.set(root, zoom);
		const draw = layers(zoom, frame.width, frame.height);
		const above = inward ? next : frame_;
		const below = inward ? frame_ : next;
		below.style.zIndex = '4';
		above.style.zIndex = '5';
		next.style.background = 'var(--surface)';
		const run = play(
			[
				[next, inward ? draw.inner : draw.outer],
				[clone, inward ? draw.outer : draw.inner]
			],
			reversed ? flight.value : inward ? 0 : 1,
			inward ? 1 : 0,
			reversed ? flight.velocity : 0
		);
		zoom.read = run.read;
		// A later zoom cancels this one and takes the picture away itself.
		run.finished.then(
			() => frame_.isConnected && done(),
			() => {}
		);
	};
}
