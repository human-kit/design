import { reducedMotion, springEasing } from '@registry/lib/motion';
import { timelineOf } from './parts';

/** The column of names folded to a rail, in rem: room for a toggle or two initials. */
export const RAIL = 3;

const NAMES = '[data-gantt-label], [data-gantt-label-header]';

/**
 * Folds or unfolds the names. The layout changes once; what is seen is the names cut back and
 * the dates sliding over, so no frame lays the chart out again.
 */
export async function fold(chart: HTMLElement, folded: boolean, commit: () => Promise<void>) {
	const corner = chart.querySelector<HTMLElement>('[data-gantt-label-header]')!;
	const rail = RAIL * parseFloat(getComputedStyle(document.documentElement).fontSize);
	const before = corner.offsetWidth;
	if (reducedMotion()) return commit();
	const timing = springEasing('default');
	const rtl = getComputedStyle(chart).direction === 'rtl';
	const clip = (cut: number) => (rtl ? `inset(0 0 0 ${cut}px)` : `inset(0 ${cut}px 0 0)`);

	const play = (width: number, back: boolean) => {
		const cut = width - rail;
		const slide = `${rtl ? cut : -cut}px 0`;
		const way = <T>(frames: T[]) => (back ? frames.reverse() : frames);
		return [
			...Array.from(chart.querySelectorAll<HTMLElement>(NAMES), (name) =>
				name.animate(way([{ clipPath: clip(0) }, { clipPath: clip(cut) }]), {
					...timing,
					fill: 'forwards'
				})
			),
			...timelineOf(chart).map((part) =>
				part.animate(way([{ translate: '0 0' }, { translate: slide }]), {
					...timing,
					fill: 'forwards'
				})
			)
		];
	};

	if (folded) {
		const runs = play(before, false);
		await Promise.all(runs.map((run) => run.finished)).catch(() => {});
		await commit();
		for (const run of runs) run.cancel();
	} else {
		await commit();
		play(corner.offsetWidth, true);
	}
}

/** A swipe along the names folds them, one the other way brings them back. */
export function swipeNames(set: (folded: boolean) => void) {
	return (chart: HTMLElement) => {
		let from: { x: number; y: number; id: number } | null = null;
		const down = (event: PointerEvent) => {
			const found = (event.target as Element).closest(NAMES);
			from =
				found && event.pointerType !== 'mouse'
					? { x: event.clientX, y: event.clientY, id: event.pointerId }
					: null;
		};
		const move = (event: PointerEvent) => {
			if (event.pointerId !== from?.id) return;
			const dx = event.clientX - from.x;
			if (Math.abs(dx) < 24 || Math.abs(dx) < 1.5 * Math.abs(event.clientY - from.y)) return;
			from = null;
			const rtl = getComputedStyle(chart).direction === 'rtl';
			set(rtl ? dx > 0 : dx < 0);
		};
		chart.addEventListener('pointerdown', down);
		chart.addEventListener('pointermove', move);
		return () => {
			chart.removeEventListener('pointerdown', down);
			chart.removeEventListener('pointermove', move);
		};
	};
}
