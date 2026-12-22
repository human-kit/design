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

/**
 * On the box around a meter's fill: it fills from empty the first time it is seen, and a new
 * value moves it on with a spring, keeping its speed. One number drives the bar, the steps or
 * the ring (`--meter-now`) and the count beside it, so they never drift apart. The server draws
 * the final value; theme.css holds it empty until it is seen, only where script runs.
 */
export function gaugeMotion({ fill, count }: GaugeTarget) {
	return (node: HTMLElement) => {
		const root = node.closest<HTMLElement>('[data-meter-root]');
		let frame = 0;
		let seenBy: IntersectionObserver | undefined;

		const write = (value: number) => {
			node.style.setProperty('--meter-now', `${Math.max(0, Math.min(1, value))}`);
			const text = root?.querySelector('[data-meter-count]')?.firstChild;
			// The text node is Svelte's: change what it says, never the node.
			if (text) text.nodeValue = count(Math.max(0, Math.min(1, value)));
		};
		const show = () => {
			node.setAttribute('data-seen', '');
			root?.setAttribute('data-seen', '');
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

		node.setAttribute('data-watched', '');
		root?.setAttribute('data-watched', '');

		const known = gauges.get(node);
		if (known) run(known);
		else {
			seenBy = new IntersectionObserver(
				([entry]) => {
					if (!entry.isIntersecting) return;
					seenBy?.disconnect();
					const gauge = { now: 0, velocity: 0 };
					gauges.set(node, gauge);
					show();
					run(gauge);
				},
				{ threshold: 0.6 }
			);
			seenBy.observe(node);
		}

		return () => {
			cancelAnimationFrame(frame);
			seenBy?.disconnect();
		};
	};
}
