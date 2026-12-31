/**
 * The kit's motion: springs, and what a finger needs from them. Position, size and scale move
 * with a spring; opacity and colour stay short eases.
 *
 * Use the cheapest thing that works:
 *
 * 1. A state that CSS knows about: transition with the theme's spring, which is the same curve as
 *    the one below: `transition-[translate] duration-(--duration-spring-default) ease-spring-default`.
 * 2. A press: the `press` utility. It answers at touch-down.
 * 3. A value that a finger drives or throws: follow it 1:1 by writing the style, then `springTo`
 *    with the velocity from `trackVelocity`. Past an end, `rubberband` the distance.
 * 4. Siblings that make room: `{@attach makeRoom()}` on their parent.
 * 5. A pill that travels between places the primitive does not measure: `{@attach travellingPill()}`.
 *
 * Nothing here touches the page until it is called, so it is safe to import on the server. With
 * reduced motion every helper goes to the end at once.
 */

export type SpringName = 'default' | 'snappy' | 'quick' | 'soft' | 'throw';

/**
 * `response` is how quickly it gets there, in seconds, and `damping` how it arrives: 1 does not
 * pass its mark, under 1 does. Only `throw`, for what a finger threw, overshoots.
 */
export const springs: Record<SpringName, { response: number; damping: number }> = {
	/** A panel, a row making room, a value that changed. */
	default: { response: 0.35, damping: 1 },
	/** Small and close to the finger: a pill, a chip, a button that appears. */
	snappy: { response: 0.25, damping: 1 },
	/** What the user makes over and over, and must never wait for: a tag that is added, a tool that is picked. */
	quick: { response: 0.18, damping: 1 },
	/** Large surfaces: a sheet, a view that zooms. */
	soft: { response: 0.48, damping: 1 },
	/** Thrown or let go with speed. The kit's `--ease-spring`, with its hair of overshoot. */
	throw: { response: 0.38, damping: 0.74 }
};

export const reducedMotion = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where a spring is `seconds` after it starts `from` away from its mark, moving at `velocity`. */
export function springAt(name: SpringName, seconds: number, from: number, velocity = 0): number {
	const { response, damping } = springs[name];
	const omega = (2 * Math.PI) / response;
	if (damping >= 1) {
		return Math.exp(-omega * seconds) * (from + (velocity + omega * from) * seconds);
	}
	const damped = omega * Math.sqrt(1 - damping * damping);
	return (
		Math.exp(-damping * omega * seconds) *
		(from * Math.cos(damped * seconds) +
			((velocity + damping * omega * from) / damped) * Math.sin(damped * seconds))
	);
}

/** Seconds until the spring stays within `precision` of its mark. */
function settleTime(name: SpringName, from: number, velocity: number, precision: number) {
	let settled = 0;
	for (let time = 0; time <= 2; time += 1 / 120) {
		if (Math.abs(springAt(name, time, from, velocity)) > precision) settled = time + 1 / 120;
	}
	return settled;
}

/**
 * The spring as a CSS timing: what `--ease-spring-*` and `--duration-spring-*` in the theme hold. For `element.animate` and for a
 * transition written from script.
 */
export function springEasing(name: SpringName): { duration: number; easing: string } {
	const duration = settleTime(name, 1, 0, 0.002);
	const points = Array.from({ length: 33 }, (_, i) =>
		i === 32 ? 1 : Math.round((1 - springAt(name, (duration * i) / 32, 1)) * 1000) / 1000
	);
	return { duration: Math.round(duration * 1000), easing: `linear(${points.join(', ')})` };
}

export type SpringRun = {
	/** Where it is now, and how fast, in units per second. */
	read: () => { value: number; velocity: number };
	/** Stops where it is, leaves the style there, and says where that was. */
	stop: () => { value: number; velocity: number };
	finished: Promise<void>;
};

const running = new WeakMap<Element, Map<string, SpringRun>>();
// Where the last run of each element was headed: where the next one starts.
const rests = new WeakMap<Element, Map<string, number>>();

export type SpringOptions = {
	/** Where it is now. Left out: where the run it takes over is, else where the last one ended, else 0. */
	from?: number;
	to: number;
	/** Units per second, as the finger left it. Taken from the run it replaces when left out. */
	velocity?: number;
	spring?: SpringName;
	/** The style of a value: `(x) => ({ translate: `${x}px 0` })`. */
	style: (value: number) => Record<string, string>;
	/** How close counts as there: half a pixel by default, give about 0.002 for a scale. */
	precision?: number;
	/** Runs with its own name beside another run on the same element. */
	id?: string;
};

/**
 * Springs a value on an element. It plays on the compositor (`element.animate`), so it keeps its
 * frames while the page is busy, and it can be taken over at any point: a second call on the same
 * element starts from where this one is, with its speed.
 */
export function springTo(node: HTMLElement | SVGElement, options: SpringOptions): SpringRun {
	const { to, style, spring = 'default', precision = 0.5, id = 'spring' } = options;
	let runs = running.get(node);
	if (!runs) running.set(node, (runs = new Map()));
	const before = runs.get(id)?.stop();
	let ends = rests.get(node);
	if (!ends) rests.set(node, (ends = new Map()));
	const from = options.from ?? before?.value ?? ends.get(id) ?? 0;
	ends.set(id, to);
	const velocity = options.velocity ?? before?.velocity ?? 0;
	const offset = from - to;

	const write = (value: number) => {
		for (const [key, text] of Object.entries(style(value))) node.style.setProperty(key, text);
	};
	// The end is the element's own style: the animation only draws the way there.
	write(to);

	const duration = reducedMotion() ? 0 : settleTime(spring, offset, velocity, precision);
	if (!duration) {
		runs.delete(id);
		const rest = () => ({ value: to, velocity: 0 });
		return { read: rest, stop: rest, finished: Promise.resolve() };
	}

	const steps = Math.max(2, Math.ceil(duration * 60));
	const frames = Array.from({ length: steps + 1 }, (_, i) =>
		style(i === steps ? to : to + springAt(spring, (duration * i) / steps, offset, velocity))
	);
	const animation = node.animate(frames, { duration: duration * 1000, easing: 'linear' });

	let done = false;
	const read = () => {
		if (done) return { value: to, velocity: 0 };
		const time = Number(animation.currentTime ?? 0) / 1000;
		const now = springAt(spring, time, offset, velocity);
		return {
			value: to + now,
			velocity: (springAt(spring, time + 0.001, offset, velocity) - now) / 0.001
		};
	};
	const run: SpringRun = {
		read,
		stop: () => {
			const state = read();
			done = true;
			animation.cancel();
			write(state.value);
			if (runs.get(id) === run) runs.delete(id);
			return state;
		},
		finished: animation.finished.then(
			() => {
				done = true;
				if (runs.get(id) === run) runs.delete(id);
			},
			() => {}
		)
	};
	runs.set(id, run);
	return run;
}

/** The run of an element, to grab it mid-way. */
export const springOf = (node: Element, id = 'spring') => running.get(node)?.get(id);

/**
 * How far something drawn past an end follows a finger that went `distance` past it, for an area
 * of `size`: less and less, as iOS does.
 */
export function rubberband(distance: number, size: number, constant = 0.55) {
	return (distance * size * constant) / (size + constant * Math.abs(distance));
}

/** Where a throw would stop if nothing held it: pick the snap point nearest to it. */
export function project(velocity: number, deceleration = 0.998) {
	return ((velocity / 1000) * deceleration) / (1 - deceleration);
}

/** The speed of a finger, over its last tenth of a second. Feed it each move, ask at release. */
export function trackVelocity() {
	let samples: { value: number; time: number }[] = [];
	return {
		add(value: number, time = performance.now()) {
			samples.push({ value, time });
			samples = samples.filter((sample) => time - sample.time <= 100);
		},
		/** Units per second. A finger that stopped before letting go has none. */
		get(time = performance.now()) {
			const recent = samples.filter((sample) => time - sample.time <= 100);
			const [first, last] = [recent[0], recent.at(-1)];
			if (!first || !last || last.time === first.time) return 0;
			return ((last.value - first.value) / (last.time - first.time)) * 1000;
		},
		reset() {
			samples = [];
		}
	};
}

/**
 * On the parent of siblings that make room: when one enters, leaves, moves or grows, the others
 * slide to their new places instead of jumping (FLIP). They move by `translate` across and by
 * `transform` down, so do not use those on the children for anything else.
 */
export function makeRoom({ spring = 'default' }: { spring?: SpringName } = {}) {
	return (parent: HTMLElement) => {
		const places = new Map<HTMLElement, { x: number; y: number }>();
		const children = () => Array.from(parent.children) as HTMLElement[];
		// The offsets are of the layout, so a run in flight does not move them.
		const placeOf = (node: HTMLElement) => ({ x: node.offsetLeft, y: node.offsetTop });

		const settle = () => {
			for (const node of children()) {
				const before = places.get(node);
				const now = placeOf(node);
				places.set(node, now);
				if (!before) {
					sizes.observe(node);
					continue;
				}
				for (const axis of ['x', 'y'] as const) {
					const delta = before[axis] - now[axis];
					if (!delta) continue;
					const flight = springOf(node, axis)?.read();
					springTo(node, {
						id: axis,
						spring,
						from: delta + (flight?.value ?? 0),
						velocity: flight?.velocity ?? 0,
						to: 0,
						style: (value) => axisStyle(axis, value)
					});
				}
			}
		};
		const sizes = new ResizeObserver(settle);
		const list = new MutationObserver(settle);
		for (const node of children()) {
			places.set(node, placeOf(node));
			sizes.observe(node);
		}
		list.observe(parent, { childList: true });
		return () => {
			sizes.disconnect();
			list.disconnect();
		};
	};
}

// A property for each axis: two springs writing one would freeze each other's value in their
// keyframes.
const axisStyle = (axis: 'x' | 'y', value: number): Record<string, string> =>
	axis === 'x'
		? { translate: value ? `${value}px` : 'none' }
		: { transform: value ? `translateY(${value}px)` : 'none' };

/**
 * On a pill that sits under the chosen item of a row: it travels there and takes its size. The
 * pill is an absolute child of the row, at its top left corner; the row is positioned. It says
 * `data-shown` while something is chosen.
 */
export function travellingPill(
	chosen = '[aria-selected="true"], [aria-pressed="true"], [aria-current], [data-selected]',
	{ spring = 'snappy' }: { spring?: SpringName } = {}
) {
	return (pill: HTMLElement) => {
		const row = pill.parentElement!;
		// Where it was last sent. The pill moves by its `translate`, which `offsetLeft` leaves out:
		// read from there, every later change in the row sent it on the same trip again.
		let last: Record<'x' | 'y' | 'width' | 'height', number> | null = null;
		const move = () => {
			const target = row.querySelector<HTMLElement>(chosen);
			pill.toggleAttribute('data-shown', !!target);
			if (!target) return (last = null);
			const next = {
				x: target.offsetLeft,
				y: target.offsetTop,
				width: target.offsetWidth,
				height: target.offsetHeight
			};
			for (const id of ['x', 'y', 'width', 'height'] as const) {
				if (last?.[id] === next[id]) continue;
				const style = (v: number): Record<string, string> =>
					id === 'x' || id === 'y' ? axisStyle(id, v) : { [id]: `${v}px` };
				// The first place is drawn, not travelled to.
				const from = last ? (springOf(pill, id)?.read().value ?? last[id]) : next[id];
				springTo(pill, { id, spring, from, to: next[id], style });
			}
			last = next;
		};
		const chosenChanged = new MutationObserver((records) => {
			if (records.some((record) => record.target !== pill)) move();
		});
		chosenChanged.observe(row, { subtree: true, childList: true, attributes: true });
		const sized = new ResizeObserver(move);
		sized.observe(row);
		move();
		return () => {
			chosenChanged.disconnect();
			sized.disconnect();
		};
	};
}

/** iOS only answers `:active` under a finger on an element that listens for touches. */
export function pressable(node: HTMLElement) {
	const listen = () => {};
	node.addEventListener('touchstart', listen, { passive: true });
	return () => node.removeEventListener('touchstart', listen);
}
