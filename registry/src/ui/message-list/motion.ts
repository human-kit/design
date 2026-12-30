import { reducedMotion, rubberband, springEasing, springTo } from '@registry/lib/motion';

/**
 * A message that arrives while the list is live: the user's own rises out of the field marked
 * `data-message-origin`, another's springs up from its corner, and the messages above make room.
 * It plays once, when the primitive marks the item `data-entering`.
 */
export function arrive(item: HTMLElement) {
	let played = false;
	const play = () => {
		if (played || !item.hasAttribute('data-entering')) return;
		played = true;
		if (reducedMotion()) return;
		const body = item.querySelector<HTMLElement>('[data-message-body]');
		if (!body) return;
		const own = item.hasAttribute('data-own');
		const origin = own
			? item
					.closest('[data-message-list-root]')
					?.parentElement?.querySelector<HTMLElement>('[data-message-origin]')
			: null;
		makeWay(item, item.offsetHeight);
		if (origin) fly(item, body, origin);
		else {
			const { duration, easing } = springEasing('throw');
			const rtl = getComputedStyle(item).direction === 'rtl';
			body.style.transformOrigin = own === rtl ? 'left bottom' : 'right bottom';
			body.animate([{ scale: 0.5 }, { scale: 1 }], { duration, easing });
			body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' });
		}
	};
	const marked = new MutationObserver(play);
	marked.observe(item, { attributes: true, attributeFilter: ['data-entering'] });
	play();
	return () => marked.disconnect();
}

/**
 * The bubble rises from the field to its place, seen whole all the way: a copy of it flies in the
 * top layer, where neither the list nor the field cuts it, while the message itself holds its room.
 */
function fly(item: HTMLElement, body: HTMLElement, origin: HTMLElement) {
	const from = origin.getBoundingClientRect();
	const to = body.getBoundingClientRect();
	const { duration, easing } = springEasing('default');
	const layer = document.createElement('div');
	const copy = body.cloneNode(true) as HTMLElement;
	const whole = typeof layer.showPopover === 'function';
	const flying = whole ? copy : body;
	if (whole) {
		layer.popover = 'manual';
		layer.inert = true;
		layer.setAttribute('aria-hidden', 'true');
		layer.dataset.messageFlight = '';
		layer.style.cssText = `position:fixed;inset:auto;left:${to.left}px;top:${to.top}px;width:${to.width}px;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none`;
		copy.removeAttribute('data-message-body');
		copy.style.maxWidth = 'none';
		copy.style.width = `${to.width}px`;
		layer.append(copy);
		// Inside the list, so the copy inherits what the message does.
		item.closest('[data-message-list-root]')?.append(layer);
		layer.showPopover();
		body.style.visibility = 'hidden';
	}
	const rise = flying.animate(
		[{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: '0 0' }],
		{ duration, easing }
	);
	flying.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
	if (!whole) return;
	// The list can be scrolled, or grow, on the way: the landing place is followed.
	let frame = requestAnimationFrame(function follow() {
		const now = body.getBoundingClientRect();
		layer.style.left = `${now.left}px`;
		layer.style.top = `${now.top}px`;
		frame = requestAnimationFrame(follow);
	});
	const land = () => {
		cancelAnimationFrame(frame);
		body.style.visibility = '';
		layer.remove();
	};
	rise.finished.then(land, land);
}

/**
 * The messages above `item` slide up by the room it took, where the list is at its end: the
 * scroller keeps its end in place, so they would jump.
 */
export function makeWay(item: Element, room: number) {
	const row = item.closest<HTMLElement>('[data-message-list-row]');
	const viewport = item.closest<HTMLElement>('[role="feed"]');
	if (!row || !viewport || !room || reducedMotion()) return;
	const view = viewport.getBoundingClientRect();
	// Away from the end the scroll holds still, and so do the messages.
	if (row.getBoundingClientRect().bottom < view.bottom - row.offsetHeight) return;
	// All the places are read before anything moves: a read after a write lays the page out again.
	const above: HTMLElement[] = [];
	for (let node = row.previousElementSibling; node; node = node.previousElementSibling) {
		if (!(node instanceof HTMLElement) || node.getBoundingClientRect().bottom < view.top - room)
			break;
		above.push(node);
	}
	for (const node of above) {
		springTo(node, {
			from: room,
			to: 0,
			style: (y) => ({ translate: y ? `0 ${y}px` : 'none' })
		});
	}
}

/**
 * A finger that swipes toward the start draws the messages aside and shows their times; let go,
 * they spring back. Past the width of a time it gives like rubber.
 */
export function swipeTimes(viewport: HTMLElement) {
	const REACH = 64;
	let items: HTMLElement[] = [];
	let start = { x: 0, y: 0 };
	let locked: 'x' | 'y' | undefined;
	let shown = 0;

	const style = (x: number) => ({ translate: x ? `${x}px 0` : 'none' });
	const down = (event: TouchEvent) => {
		start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
		locked = undefined;
		items = Array.from(viewport.querySelectorAll<HTMLElement>('[data-message-list-item]'));
	};
	const move = (event: TouchEvent) => {
		const dx = event.touches[0].clientX - start.x;
		const dy = event.touches[0].clientY - start.y;
		if (!locked) {
			if (Math.hypot(dx, dy) < 8) return;
			const rtl = getComputedStyle(viewport).direction === 'rtl';
			locked = Math.abs(dx) > Math.abs(dy) && (rtl ? dx > 0 : dx < 0) ? 'x' : 'y';
			// Where it locked is where it starts from: no jump by the slop.
			start.x = event.touches[0].clientX;
			return;
		}
		if (locked !== 'x') return;
		// `pan-y` keeps the browser off a sideways drag; where it still takes the event, ask it not to.
		if (event.cancelable) event.preventDefault();
		const toward = getComputedStyle(viewport).direction === 'rtl' ? 1 : -1;
		const pulled = Math.max(0, dx * toward);
		shown =
			toward *
			(pulled <= REACH ? pulled : REACH + rubberband(pulled - REACH, viewport.clientWidth));
		for (const item of items) item.style.translate = style(shown).translate;
	};
	const up = () => {
		if (!shown) return;
		for (const item of items) springTo(item, { from: shown, to: 0, style, spring: 'snappy' });
		shown = 0;
	};
	viewport.addEventListener('touchstart', down, { passive: true });
	viewport.addEventListener('touchmove', move, { passive: false });
	viewport.addEventListener('touchend', up);
	viewport.addEventListener('touchcancel', up);
	return () => {
		viewport.removeEventListener('touchstart', down);
		viewport.removeEventListener('touchmove', move);
		viewport.removeEventListener('touchend', up);
		viewport.removeEventListener('touchcancel', up);
	};
}
