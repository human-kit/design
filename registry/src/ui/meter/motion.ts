import { reducedMotion, springAt } from '@registry/lib/motion';

export type GaugeTarget = {
	/** How full, from 0 to 1. */
	fill: number;
	/** The visible number when the gauge is that full. */
	count: (fill: number) => string;
};

type Gauge = { now: number; velocity: number };

// Kept across re-runs of the attachment, so a new value takes over from where the last one was.
const gauges = new WeakMap<Element, Gauge>();

/** Whether the box has been on screen with the value the server drew. */
function shown(node: HTMLElement) {
	// Still loading, the page may paint the server's value at any moment.
	if (document.readyState !== 'complete') return true;
	// Its style has run for a while, unlike one mounted in this same task: see theme.css.
	return node.getAnimations().some((animation) => Number(animation.currentTime) > 0);
}

function onScreen(node: HTMLElement) {
	const { top, bottom, left, right, height } = node.getBoundingClientRect();
	return height > 0 && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
}

/**
 * On the box around a meter's fill: one that comes into view fills from empty, and a new value
 * moves it on with a spring, keeping its speed. One number drives the bar, the steps or the ring
 * (`--meter-now`) and the count beside it, so they never drift apart. The server draws the final
 * value, and what is already on screen with it is left alone: a value once read is not taken back.
 */
export function gaugeMotion({ fill, count }: GaugeTarget) {
	return (node: HTMLElement) => {
		const root = node.closest<HTMLElement>('[data-meter-root]');
		let frame = 0;
		let seenBy: IntersectionObserver | undefined;

		const write = (value: number) => {
			const drawn = Math.max(0, Math.min(1, value));
			node.style.setProperty('--meter-now', `${drawn}`);
			// The text keeps the real value: the number on its way is only painted over it.
			const text = root?.querySelector('[data-meter-count]');
			if (drawn === fill) text?.removeAttribute('data-drawing');
			else text?.setAttribute('data-drawing', count(drawn));
		};
		const run = (gauge: Gauge) => {
			const from = gauge.now - fill;
			const velocity = gauge.velocity;
			if (reducedMotion() || (Math.abs(from) < 0.0005 && !velocity)) {
				Object.assign(gauge, { now: fill, velocity: 0 });
				write(fill);
				return;
			}
			let start: number | undefined;
			const step = (time: number) => {
				start ??= time;
				const seconds = (time - start) / 1000;
				const offset = springAt('soft', seconds, from, velocity);
				const speed = (springAt('soft', seconds + 0.001, from, velocity) - offset) / 0.001;
				const done = Math.abs(offset) < 0.001 && Math.abs(speed) < 0.01;
				Object.assign(gauge, { now: done ? fill : fill + offset, velocity: done ? 0 : speed });
				write(gauge.now);
				if (!done) frame = requestAnimationFrame(step);
			};
			write(gauge.now);
			frame = requestAnimationFrame(step);
		};

		const known = gauges.get(node);
		if (!known && !reducedMotion()) {
			if (shown(node) && onScreen(node)) {
				gauges.set(node, { now: fill, velocity: 0 });
				// It may have been held empty until now.
				write(fill);
			} else {
				// Out of sight, or not painted yet: empty it, and fill it when it is seen.
				write(0);
				seenBy = new IntersectionObserver(
					([entry]) => {
						if (!entry.isIntersecting) return;
						seenBy?.disconnect();
						const gauge = { now: 0, velocity: 0 };
						gauges.set(node, gauge);
						run(gauge);
					},
					{ threshold: 0.6 }
				);
				seenBy.observe(node);
			}
		} else if (known) run(known);

		return () => {
			cancelAnimationFrame(frame);
			seenBy?.disconnect();
		};
	};
}
