import { isPhone } from '@registry/lib/presentation';
import { springOf, springTo } from '@registry/lib/motion';

const TRIGGER = '[data-menubar-trigger]';
const ROW = '[data-menubar-content] [role^="menuitem"]';

/**
 * The fill under the name whose menu is open. It travels along the bar with the menus, and
 * appears in place when the first one opens.
 */
export function openPill(pill: HTMLElement) {
	const bar = pill.parentElement!;
	let shown = false;
	const move = () => {
		const name = bar.querySelector<HTMLElement>(`${TRIGGER}[aria-expanded="true"]`);
		pill.style.opacity = name ? '1' : '0';
		if (!name) return (shown = false);
		pill.style.height = `${name.offsetHeight}px`;
		const places = [
			['x', name.offsetLeft, (v: number) => ({ translate: `${v}px ${name.offsetTop}px` })],
			['width', name.offsetWidth, (v: number) => ({ width: `${v}px` })]
		] as const;
		for (const [id, to, style] of places) {
			const flight = springOf(pill, id)?.read().value;
			const from = shown ? (flight ?? (id === 'x' ? lastX : lastWidth)) : to;
			springTo(pill, { id, from, to, style, spring: 'snappy' });
		}
		[lastX, lastWidth] = [name.offsetLeft, name.offsetWidth];
		shown = true;
	};
	let lastX = 0;
	let lastWidth = 0;
	const opened = new MutationObserver(move);
	opened.observe(bar, { subtree: true, attributeFilter: ['aria-expanded'] });
	const sized = new ResizeObserver(move);
	sized.observe(bar);
	return () => {
		opened.disconnect();
		sized.disconnect();
	};
}

/**
 * The press of a desktop menu bar: the menu opens as the button goes down, and a drag onto a row
 * chooses it on release. A click that does not move leaves the menu open, as ever. On a phone a
 * menu is a sheet, which opens on a tap.
 */
export function pressDrag(bar: HTMLElement) {
	let swallow = false;
	let end: (() => void) | null = null;

	const down = (event: PointerEvent) => {
		swallow = false;
		const name = (event.target as Element).closest<HTMLElement>(TRIGGER);
		if (event.button !== 0 || !name || isPhone()) return;
		const wasOpen = name.getAttribute('aria-expanded') === 'true';
		// A finger holds the button it landed on: let go, so the rows under it hear it.
		if (name.hasPointerCapture(event.pointerId)) name.releasePointerCapture(event.pointerId);
		if (!wasOpen) {
			name.click();
			swallow = true;
		}
		const start = { x: event.clientX, y: event.clientY };
		let dragged = false;
		let lit: Element | null = null;
		const under = (at: PointerEvent) => document.elementFromPoint(at.clientX, at.clientY);
		const move = (at: PointerEvent) => {
			if (Math.hypot(at.clientX - start.x, at.clientY - start.y) > 8) dragged = true;
			// A finger sends no hover: light the row under it as a mouse would.
			if (at.pointerType !== 'touch') return;
			const row = under(at)?.closest(ROW) ?? null;
			if (row && row !== lit) {
				row.dispatchEvent(new PointerEvent('pointerenter', at));
			}
			lit = row;
		};
		const up = (at: PointerEvent) => {
			end?.();
			if (!dragged) return;
			const target = under(at);
			const row = target?.closest<HTMLElement>(ROW);
			if (row) row.click();
			else if (!target?.closest(`${TRIGGER}, [data-menubar-content]`)) {
				bar.querySelector<HTMLElement>(`${TRIGGER}[aria-expanded="true"]`)?.click();
			}
		};
		end = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', cancel);
			end = null;
		};
		const cancel = () => end?.();
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', cancel);
	};

	// The click that follows the press that opened the menu would close it again.
	const click = (event: MouseEvent) => {
		if (!swallow || event.detail === 0) return;
		swallow = false;
		event.stopPropagation();
	};

	bar.addEventListener('pointerdown', down);
	bar.addEventListener('click', click, true);
	return () => {
		end?.();
		bar.removeEventListener('pointerdown', down);
		bar.removeEventListener('click', click, true);
	};
}

/**
 * From one menu of the bar to the next the panel does not close and open: the new one starts
 * where the old one was, and travels and takes its size on the spring. `clip-path` draws the
 * size, so nothing is laid out again on the way.
 */
export function morphFrom(kit: { last?: DOMRectReadOnly | Box }) {
	return (panel: HTMLElement) => {
		let moved = false;
		const settle = () => {
			// Not placed yet.
			if (!panel.style.left) return;
			const box = {
				left: parseFloat(panel.style.left),
				top: parseFloat(panel.style.top),
				width: panel.offsetWidth,
				height: panel.offsetHeight
			};
			const from = kit.last;
			kit.last = box;
			if (moved) return;
			moved = true;
			if (!from || !panel.hasAttribute('data-switching')) return;
			springTo(panel, {
				id: 'x',
				from: (from as Box).left - box.left,
				to: 0,
				style: (v) => ({ translate: `${v}px 0` }),
				spring: 'snappy'
			});
			const wider = Math.max(0, box.width - from.width);
			const taller = Math.max(0, box.height - from.height);
			if (!wider && !taller) return;
			const run = springTo(panel, {
				id: 'clip',
				from: 1,
				to: 0,
				precision: 0.005,
				spring: 'snappy',
				// The negative insets leave the shadow whole on the sides that are not cut.
				style: (v) => ({
					'clip-path': `inset(-48px ${v * wider - (1 - v) * 48}px ${v * taller - (1 - v) * 48}px -48px round var(--panel-radius, 0.75rem))`
				})
			});
			void run.finished.then(() => panel.style.removeProperty('clip-path'));
		};
		const placed = new MutationObserver(settle);
		placed.observe(panel, { attributes: true, attributeFilter: ['style'] });
		const sized = new ResizeObserver(settle);
		sized.observe(panel);
		return () => {
			placed.disconnect();
			sized.disconnect();
		};
	};
}

type Box = { left: number; top: number; width: number; height: number };
