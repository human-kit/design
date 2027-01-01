import type { PreviewCardKit } from './context';
import { project, springOf, springTo, trackVelocity } from '@registry/lib/motion';

/** How long a finger holds a link before its card shows, and how far it may wander meanwhile. */
const HOLD = 350;
const SLOP = 10;
/** Past this far, thrown or pulled, the card is dismissed. */
const AWAY = 140;

/**
 * The card under a finger: it goes where the finger goes, and shrinks a little on the way out.
 * Let go far enough, or thrown, it is dismissed; else it springs back. Each way is a property of
 * its own: two springs writing one would leave the card short of home.
 */
function carry(card: () => HTMLElement | null, dismiss: () => void) {
	const x = trackVelocity();
	const y = trackVelocity();
	let start = { x: 0, y: 0 };
	let base = { x: 0, y: 0 };
	let moved = { x: 0, y: 0 };
	const draw = (node: HTMLElement, at: { x: number; y: number }) => {
		const far = Math.hypot(at.x, at.y);
		node.style.translate = `${at.x}px`;
		node.style.transform = `translateY(${at.y}px)`;
		node.style.scale = `${1 - Math.min(far, 300) / 1500}`;
	};
	return {
		grab(event: PointerEvent) {
			const node = card();
			start = { x: event.clientX, y: event.clientY };
			// Caught on its way back, it is held where it is.
			base = {
				x: (node && springOf(node, 'x')?.stop().value) || 0,
				y: (node && springOf(node, 'y')?.stop().value) || 0
			};
			moved = base;
			x.reset();
			y.reset();
		},
		move(event: PointerEvent) {
			const node = card();
			if (!node) return;
			const dx = event.clientX - start.x;
			const dy = event.clientY - start.y;
			moved = { x: base.x + dx, y: base.y + dy };
			x.add(dx);
			y.add(dy);
			node.style.transition = 'none';
			// It shrinks about its own middle, not the link's corner, so it stays under the finger.
			node.style.transformOrigin = 'center';
			draw(node, moved);
		},
		release() {
			const node = card();
			if (!node) return;
			node.style.removeProperty('transition');
			const [vx, vy] = [x.get(), y.get()];
			const far = Math.hypot(moved.x + project(vx, 0.99), moved.y + project(vy, 0.99));
			if (far > AWAY) {
				node.style.removeProperty('scale');
				return dismiss();
			}
			node.style.removeProperty('scale');
			for (const [id, from, velocity] of [
				['x', moved.x, vx],
				['y', moved.y, vy]
			] as const) {
				springTo(node, {
					id,
					from,
					velocity,
					to: 0,
					spring: 'throw',
					style: (value): Record<string, string> =>
						id === 'x'
							? { translate: value ? `${value}px` : 'none' }
							: { transform: value ? `translateY(${value}px)` : 'none' }
				});
			}
			moved = { x: 0, y: 0 };
		}
	};
}

/**
 * On a link: a finger that holds it peeks at the card, the page dimmed behind. Letting go keeps
 * it; dragging away dismisses it. A tap stays a tap, and follows the link.
 */
export function holdToPeek(kit: PreviewCardKit | undefined) {
	return (link: HTMLElement) => {
		if (!kit) return;
		let timer: ReturnType<typeof setTimeout> | undefined;
		let from = { x: 0, y: 0 };
		let held = false;
		let finger: number | null = null;
		const drag = carry(
			() => kit.card,
			() => (kit.open = false)
		);
		const let_go = () => {
			clearTimeout(timer);
			delete link.dataset.holding;
			finger = null;
		};
		const down = (event: PointerEvent) => {
			held = false;
			if (event.pointerType !== 'touch' || !event.isPrimary) return;
			finger = event.pointerId;
			from = { x: event.clientX, y: event.clientY };
			link.dataset.holding = '';
			timer = setTimeout(() => {
				held = true;
				delete link.dataset.holding;
				kit.peek = true;
				kit.trigger = link;
				kit.open = true;
				drag.grab({ clientX: from.x, clientY: from.y } as PointerEvent);
			}, HOLD);
		};
		const move = (event: PointerEvent) => {
			if (event.pointerId !== finger) return;
			if (held) return drag.move(event);
			if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > SLOP) let_go();
		};
		const up = (event: PointerEvent) => {
			if (event.pointerId !== finger) return;
			if (held) drag.release();
			let_go();
		};
		// Once the card is up the finger is its own, not the page's to scroll with.
		const stay = (event: TouchEvent) => held && finger !== null && event.preventDefault();
		const click = (event: MouseEvent) => {
			if (!held) return;
			held = false;
			event.preventDefault();
			event.stopPropagation();
		};
		const menu = (event: Event) => finger !== null && event.preventDefault();
		link.addEventListener('pointerdown', down);
		link.addEventListener('pointermove', move);
		link.addEventListener('pointerup', up);
		link.addEventListener('pointercancel', up);
		link.addEventListener('touchmove', stay, { passive: false });
		link.addEventListener('click', click, true);
		link.addEventListener('contextmenu', menu);
		return () => {
			clearTimeout(timer);
			link.removeEventListener('pointerdown', down);
			link.removeEventListener('pointermove', move);
			link.removeEventListener('pointerup', up);
			link.removeEventListener('pointercancel', up);
			link.removeEventListener('touchmove', stay);
			link.removeEventListener('click', click, true);
			link.removeEventListener('contextmenu', menu);
		};
	};
}

/** On a peeked card: a finger drags it, and flings it away. A tap on a control stays a tap. */
export function dragAway(kit: PreviewCardKit) {
	return (card: HTMLElement) => {
		const drag = carry(
			() => card,
			() => (kit.open = false)
		);
		let finger: number | null = null;
		let from = { x: 0, y: 0 };
		let dragged = false;
		const down = (event: PointerEvent) => {
			if (!kit.peek || !event.isPrimary) return;
			finger = event.pointerId;
			from = { x: event.clientX, y: event.clientY };
			dragged = false;
			drag.grab(event);
		};
		const move = (event: PointerEvent) => {
			if (event.pointerId !== finger) return;
			if (!dragged && Math.hypot(event.clientX - from.x, event.clientY - from.y) <= SLOP) return;
			if (!dragged) card.setPointerCapture(event.pointerId);
			dragged = true;
			drag.move(event);
		};
		const up = (event: PointerEvent) => {
			if (event.pointerId !== finger) return;
			finger = null;
			if (dragged) drag.release();
		};
		const click = (event: MouseEvent) => {
			if (!dragged) return;
			dragged = false;
			event.preventDefault();
			event.stopPropagation();
		};
		card.addEventListener('pointerdown', down);
		card.addEventListener('pointermove', move);
		card.addEventListener('pointerup', up);
		card.addEventListener('pointercancel', up);
		card.addEventListener('click', click, true);
		return () => {
			card.removeEventListener('pointerdown', down);
			card.removeEventListener('pointermove', move);
			card.removeEventListener('pointerup', up);
			card.removeEventListener('pointercancel', up);
			card.removeEventListener('click', click, true);
		};
	};
}
