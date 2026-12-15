/**
 * What a drag looks like and how it moves, shared by Sortable and Kanban. The primitive moves
 * nothing on its own: it gives each item the distance to make room in `--sortable-shift`, and the
 * styled parts turn that into motion here, so a list and a board drag alike.
 *
 * The motion is the IVF tracker's: the items that make room slide in 150ms while a drag is open,
 * the item lands on its new place in 200ms on a quint ease-out, and the copy under the pointer
 * lifts in 150ms. With reduced motion everything jumps.
 *
 * Written out whole, as Tailwind finds a class only as it reads in the source.
 */
import { tick } from 'svelte';

export const drag = {
	/**
	 * The items that make room along a column. Each item states its own shift as none: the
	 * primitive writes `--sortable-shift` only on an item that moves, and a custom property is
	 * inherited, so a card left without one took its column's. Carried along a board, a column
	 * made the cards of the columns it passed slide down by its width, out of their trays. The
	 * value the primitive writes is in the item's `style`, thus above this one. Drop the reset once
	 * the primitive writes `0px` on every item itself.
	 */
	shiftY: '[--sortable-shift:0px] translate-y-(--sortable-shift)',
	/** The items that make room along a row, each with its own shift, as along a column. */
	shiftX: '[--sortable-shift:0px] translate-x-(--sortable-shift)',
	/**
	 * The slide, only while a drag is open (the root and each list show `data-dragging`): at the
	 * drop the shifts go away in the same frame as the order changes, and the slide on drop takes
	 * over from there.
	 */
	transition:
		'in-data-[dragging=true]:transition-[translate] in-data-[dragging=true]:duration-150 motion-reduce:transition-none',
	/**
	 * A keyboard drag carries the item itself to its target, above the rest. A pointer drag
	 * leaves it at its place, as a placeholder hidden under the items that make room, and the
	 * copy follows the pointer instead: the room they open is where it lands.
	 */
	carried:
		'data-dragging:z-10 data-dragging:translate-x-(--sortable-drag-x) data-dragging:translate-y-(--sortable-drag-y)',
	placeholder: 'data-placeholder:opacity-0 data-placeholder:translate-none!',
	/**
	 * The grip that starts a drag: quiet until the pointer is on it, its ring for the keyboard.
	 * On a touch device it keeps its size, the hit area grows to a finger. A control beside it (a
	 * card's checkbox) grows too, and came later, so its hit area lay over half the grip: a tap on
	 * the dots ticked the box. The grip stands above its neighbours, and its own hit area grows
	 * only away from what follows it, so each keeps the box it draws.
	 */
	handle: [
		'hit-area relative z-1 before:end-0! grid w-[calc(var(--icon-size-sm,0.875rem)+4px)] shrink-0 cursor-grab place-items-center self-stretch',
		'rounded-[calc(var(--row-radius,0.5rem)-2px)] text-ink-subtle transition-ink outline-hidden',
		'hover:text-ink data-focus-visible:text-ink data-focus-visible:shadow-focus',
		'data-disabled:cursor-default data-disabled:opacity-45 data-disabled:hover:text-ink-subtle',
		'[&_svg]:size-[var(--icon-size-sm,0.875rem)]'
	].join(' '),
	/**
	 * The copy under the pointer lifts as it appears: from flat to a floating panel's shadow,
	 * through `@starting-style`, so a fixed copy that the primitive positions needs no script.
	 */
	lift: 'data-lifted:transition-[box-shadow,rotate] data-lifted:duration-150 data-lifted:ease-out-strong motion-reduce:transition-none',
	/**
	 * The room a list grows by at its end while an item from another list is over it: the primitive
	 * gives it in `--sortable-list-shift`, so the last item does not slide past the edge. Each list
	 * states its own room as none, so a list held in another one does not take its room.
	 */
	listRoom:
		'[--sortable-list-shift:0px] in-data-[dragging=true]:transition-[padding] in-data-[dragging=true]:duration-150'
} as const;

/** The quint ease-out of the IVF tracker's row flip: what arrives slows hard into place. */
const LAND_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const LAND_MS = 200;

const reducedMotion = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The copy under the pointer of the root `container`. It is drawn under the body, out of the root,
 * and named after the root's id by `data-drag-overlay`.
 */
function overlayOf(container: HTMLElement) {
	if (!container.id) return null;
	const selector = `[data-drag-overlay="${CSS.escape(container.id)}"]`;
	return container.ownerDocument.querySelector<HTMLElement>(selector);
}

/**
 * Where the copy under the pointer takes its look from, now that it is drawn under the body: the
 * density and the dark theme that an ancestor of the root forces on what it holds. Variables an
 * ancestor sets itself (`style="--row-radius: …"`) stay behind, as for every overlay of the kit.
 */
export function overlayScope(root: HTMLElement | null | undefined) {
	return {
		density: root?.closest<HTMLElement>('[data-density]')?.dataset.density,
		dark: !!root?.closest('.dark')
	};
}

/** The items to animate in `container`, by key: not the copies inside the overlay. */
function keyed(container: HTMLElement, prefix: string) {
	const nodes = new Map<string, HTMLElement>();
	for (const node of container.querySelectorAll<HTMLElement>('[data-drag-key]')) {
		const key = node.dataset.dragKey ?? '';
		if (!key.startsWith(prefix) || node.closest('[data-sortable-overlay]')) continue;
		nodes.set(key, node);
	}
	return nodes;
}

/**
 * Slides each item of `container` from where it is on the screen now to where the move puts it.
 * Call it from `onDragEnd`, which comes before the page changes: it reads the places at once, and
 * after the next tick slides each item that moved from there. The dropped item starts at the copy
 * under the pointer, so it lands from where it was let go; a cancel slides it back the same way.
 *
 * `prefix` keeps a board to one kind: a column that moves carries its cards, and a card moved
 * with it would slide twice.
 */
export function slideOnDrop(container: HTMLElement | null, draggedKey: string, prefix = '') {
	if (!container || reducedMotion()) return;
	const before = new Map<string, DOMRect>();
	for (const [key, node] of keyed(container, prefix)) before.set(key, node.getBoundingClientRect());
	const overlay = overlayOf(container);
	if (overlay) before.set(draggedKey, overlay.getBoundingClientRect());

	void tick().then(() => {
		for (const [key, node] of keyed(container, prefix)) {
			const from = before.get(key);
			if (!from) continue;
			const to = node.getBoundingClientRect();
			const dx = from.left - to.left;
			const dy = from.top - to.top;
			if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
			// The dropped item passes over its neighbours on its way, not under them.
			const raised = key === draggedKey ? { zIndex: '10' } : {};
			node.animate(
				[
					{ transform: `translate(${dx}px, ${dy}px)`, ...raised },
					{ transform: 'none', ...raised }
				],
				{ duration: LAND_MS, easing: LAND_EASING }
			);
		}
	});
}

/** What a copy must not keep: the ids and the stops of the item, and its state in the drag. */
const COPY_DROPPED = [
	'id',
	'tabindex',
	'style',
	'role',
	'aria-roledescription',
	'aria-describedby',
	'aria-labelledby',
	'data-drag-key',
	'data-dragging',
	'data-placeholder',
	'data-shifted',
	'data-focused',
	'data-focus-visible',
	'data-drop-position'
];

/**
 * An attachment that fills the overlay with a copy of the item under drag: the same markup and
 * the same classes, marked `data-lifted` so the item's own recipe draws it raised. The copy is
 * inert and hidden from assistive technology, as the overlay around it is.
 */
export function copyOf(source: HTMLElement | null | undefined) {
	return (node: HTMLElement) => {
		if (!source) return;
		const copy = source.cloneNode(true) as HTMLElement;
		for (const element of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
			for (const name of COPY_DROPPED) element.removeAttribute(name);
		}
		copy.setAttribute('data-lifted', '');
		copy.style.width = '100%';
		copy.style.height = '100%';
		copy.style.margin = '0';
		node.append(copy);
		return () => copy.remove();
	};
}

/**
 * The item a press on `target` would pick up: the one whose grip it is on, or the nearest item
 * without a grip of its own. A press off the grip of a card that has one picks nothing up.
 */
function pressedItem(target: EventTarget | null, root: HTMLElement) {
	if (!(target instanceof Element) || !root.contains(target)) return null;
	if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) {
		return null;
	}
	const handle = target.closest<HTMLElement>('[data-sortable-handle]');
	if (handle && root.contains(handle)) return handle.closest<HTMLElement>('[data-sortable-item]');
	for (
		let item = target.closest<HTMLElement>('[data-sortable-item]');
		item && root.contains(item);
		item = item.parentElement?.closest<HTMLElement>('[data-sortable-item]') ?? null
	) {
		const ownHandle = [...item.querySelectorAll('[data-sortable-handle]')].some(
			(node) => node.closest('[data-sortable-item]') === item
		);
		if (!ownHandle) return item;
	}
	return null;
}

/**
 * Aims a pointer drag in `root` with the centre of what is carried, not with the pointer.
 *
 * The primitive picks the list and the place under one point, the pointer's. A card grabbed by
 * its edge could then lie almost whole over the next column and still drop back where it came
 * from, as the pointer had not crossed yet. Kanban boards aim with the card instead: it goes to
 * the column its centre is over, and between the cards its centre falls between.
 *
 * The point the primitive reads moves with the pointer, a fixed distance from it: the distance
 * from where the item was grabbed to its centre. The press and each move of that pointer carry
 * the point shifted by it, so the copy under the pointer, drawn from the moves since the press,
 * stays under the finger, while the lists are hit with the centre. Where no item is found the
 * point stays the pointer's.
 *
 * The listeners on the window go in before the primitive's, which it adds on the press: thus
 * they run first and the primitive reads the shifted point. Remove once the primitive aims with
 * the item's box itself.
 */
export function aimAtCentre(root: HTMLElement | null | undefined) {
	if (!root) return;
	const view = root.ownerDocument.defaultView;
	if (!view) return;
	let aim: { pointerId: number; x: number; y: number } | null = null;

	const shift = (event: PointerEvent) => {
		if (!aim || event.pointerId !== aim.pointerId) return;
		Object.defineProperties(event, {
			clientX: { value: event.clientX + aim.x, configurable: true },
			clientY: { value: event.clientY + aim.y, configurable: true }
		});
	};
	const stop = (event: PointerEvent) => {
		if (aim && event.pointerId !== aim.pointerId) return;
		shift(event);
		aim = null;
		view.removeEventListener('pointermove', shift, true);
		view.removeEventListener('pointerup', stop, true);
		view.removeEventListener('pointercancel', stop, true);
	};
	const press = (event: PointerEvent) => {
		if (event.button !== 0 || !event.isPrimary || aim) return;
		const item = pressedItem(event.target, root);
		if (!item) return;
		const rect = item.getBoundingClientRect();
		aim = {
			pointerId: event.pointerId,
			x: rect.left + rect.width / 2 - event.clientX,
			y: rect.top + rect.height / 2 - event.clientY
		};
		shift(event);
		view.addEventListener('pointermove', shift, true);
		view.addEventListener('pointerup', stop, true);
		view.addEventListener('pointercancel', stop, true);
	};

	root.addEventListener('pointerdown', press, true);
	return () => {
		root.removeEventListener('pointerdown', press, true);
		view.removeEventListener('pointermove', shift, true);
		view.removeEventListener('pointerup', stop, true);
		view.removeEventListener('pointercancel', stop, true);
	};
}

/** The item element with this key in `container`, outside the overlay. */
export function findItem(container: HTMLElement | null | undefined, key: string) {
	if (!container) return null;
	const selector = `[data-drag-key="${CSS.escape(key)}"]`;
	for (const node of container.querySelectorAll<HTMLElement>(selector)) {
		if (!node.closest('[data-sortable-overlay]')) return node;
	}
	return null;
}
