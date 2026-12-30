import { reducedMotion, springTo, trackVelocity, type SpringRun } from '@registry/lib/motion';
import { tick } from 'svelte';

export type LiftOptions = {
	/** What can be picked up, as a selector. */
	item: string;
	/** The attribute that names an item, the same on each of its parts. */
	key: string;
	/** A press here resizes and lifts nothing. */
	resize: string;
	/** Copies of the items that are not the page's own. */
	ignore?: string;
};

/**
 * For the views of time. An event or a task picked up by a pointer comes off the page and stays under it 1:1, while the
 * primitive's preview shows the slot it would take. Let go, it springs into its place with the
 * speed it had. `onLift` tells a press that lifted from a press that opens.
 */
export function lift(options: LiftOptions, onLift?: () => void) {
	const { key, resize, ignore = ':not(*)' } = options;
	const ITEM = `${options.item}:not([data-preview])`;
	const PREVIEW = `${options.item}[data-preview]`;
	return (root: HTMLElement) => {
		let pressed: { id: number; x: number; y: number; event: HTMLElement } | null = null;
		let last = { x: 0, y: 0 };
		let held: {
			node: HTMLElement;
			key: string;
			box: DOMRect;
			from: { x: number; y: number };
		} | null = null;
		const speed = { x: trackVelocity(), y: trackVelocity() };

		// The copy says the time of the slot under it, as the preview does.
		let said = '';
		const retell = () => {
			const preview = Array.from(root.querySelectorAll<HTMLElement>(PREVIEW)).find(
				(found) => !found.closest(ignore)
			);
			if (!held || !preview || preview.textContent === said) return;
			said = preview.textContent ?? '';
			held.node.replaceChildren(
				...Array.from(preview.childNodes, (child) => child.cloneNode(true))
			);
		};
		const told = new MutationObserver(retell);

		const follow = () => {
			if (!held) return;
			held.node.style.translate = `${last.x - held.from.x}px ${last.y - held.from.y}px`;
		};

		function pick() {
			if (!pressed || held) return;
			const { event } = pressed;
			const box = event.getBoundingClientRect();
			const node = event.cloneNode(true) as HTMLElement;
			for (const name of [
				'id',
				'role',
				'tabindex',
				'aria-label',
				'aria-describedby',
				options.item.slice(1, -1),
				'data-dragging'
			]) {
				node.removeAttribute(name);
			}
			node.setAttribute('data-lifted', '');
			node.setAttribute('aria-hidden', 'true');
			// In the top layer: no parent's transform or clip can hold it.
			node.setAttribute('popover', 'manual');
			node.style.cssText += `;position:fixed;inset:auto;margin:0;border:0;padding:0;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;pointer-events:none;`;
			root.append(node);
			node.showPopover?.();
			held = { node, key: event.getAttribute(key)!, box, from: { x: pressed.x, y: pressed.y } };
			follow();
			said = event.textContent ?? '';
			// The slot it would take is a plain box while the copy is in the air.
			root.dataset.lifting = '';
			told.observe(root, { childList: true, subtree: true, characterData: true });
			onLift?.();
			navigator.vibrate?.(8);
			if (reducedMotion()) return;
			// A small box can grow more than a large one before it reads as a jump.
			const grown = 1 + Math.min(0.08, 8 / Math.max(box.width, 1));
			springTo(node, {
				id: 'lift',
				spring: 'snappy',
				from: 1,
				to: grown,
				precision: 0.002,
				style: (value) => ({ scale: String(value) })
			});
		}

		async function settle() {
			const item = held;
			if (!item) return;
			held = null;
			told.disconnect();
			delete root.dataset.lifting;
			const velocity = { x: speed.x.get(), y: speed.y.get() };
			const at = { x: last.x - item.from.x, y: last.y - item.from.y };
			await tick();
			const { node, box } = item;
			// The place it takes: of its parts, the one nearest to where it was let go.
			const distance = (found: HTMLElement) => {
				const rect = found.getBoundingClientRect();
				return Math.hypot(rect.x - box.x - at.x, rect.y - box.y - at.y);
			};
			const places = Array.from(root.querySelectorAll<HTMLElement>(ITEM)).filter(
				(found) => found.getAttribute(key) === item.key && !found.closest(ignore)
			);
			// Measured where they will be, not on their way there.
			for (const place of places) {
				place.style.setProperty('transition', 'none', 'important');
				for (const animation of place.getAnimations()) animation.finish();
			}
			const target = places.sort((a, b) => distance(a) - distance(b))[0];
			const done = () => {
				node.remove();
				if (!target) return;
				target.style.opacity = '';
				// Seen at once: with the transition back in the same frame it would fade in.
				void target.offsetWidth;
				target.style.transition = '';
			};
			if (!target || reducedMotion()) return done();
			const rect = target.getBoundingClientRect();
			// Unseen but still there for a pointer: let go after a hold that moved nothing, the
			// finger's click comes now, and must not fall through to what lies under.
			target.style.opacity = '0';
			node.setAttribute('data-settling', '');
			// The two axes are springs of their own, drawn together.
			const hidden = () => ({});
			const run = (id: 'x' | 'y', to: number): SpringRun =>
				springTo(node, {
					id,
					spring: 'throw',
					from: at[id],
					to,
					velocity: velocity[id],
					style: hidden
				});
			const x = run('x', rect.x - box.x);
			const y = run('y', rect.y - box.y);
			const frame = () => {
				if (!node.isConnected) return;
				node.style.translate = `${x.read().value}px ${y.read().value}px`;
				requestAnimationFrame(frame);
			};
			frame();
			springTo(node, {
				id: 'lift',
				to: 1,
				precision: 0.002,
				style: (value) => ({ scale: String(value) })
			});
			node.animate([{}, { width: `${rect.width}px`, height: `${rect.height}px` }], {
				duration: 220,
				easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
				fill: 'forwards'
			});
			await Promise.all([x.finished, y.finished, new Promise((end) => setTimeout(end, 260))]);
			done();
		}

		const down = (event: PointerEvent) => {
			const target = event.target as Element;
			const found = target.closest<HTMLElement>(ITEM);
			last = { x: event.clientX, y: event.clientY };
			pressed =
				found && !target.closest(resize) ? { id: event.pointerId, ...last, event: found } : null;
			speed.x.reset();
			speed.y.reset();
		};
		const move = (event: PointerEvent) => {
			if (event.pointerId !== pressed?.id) return;
			last = { x: event.clientX, y: event.clientY };
			speed.x.add(last.x);
			speed.y.add(last.y);
			follow();
		};
		const up = (event: PointerEvent) => {
			if (event.pointerId === pressed?.id) pressed = null;
		};
		const drag = new MutationObserver(() => {
			if (root.dataset.dragging === 'move') pick();
			else void settle();
		});
		drag.observe(root, { attributes: true, attributeFilter: ['data-dragging'] });
		const view = root.ownerDocument.defaultView!;
		root.addEventListener('pointerdown', down, true);
		view.addEventListener('pointermove', move, true);
		view.addEventListener('pointerup', up);
		view.addEventListener('pointercancel', up);
		return () => {
			drag.disconnect();
			told.disconnect();
			held?.node.remove();
			root.removeEventListener('pointerdown', down, true);
			view.removeEventListener('pointermove', move, true);
			view.removeEventListener('pointerup', up);
			view.removeEventListener('pointercancel', up);
		};
	};
}
