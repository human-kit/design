/**
 * What a drag looks like and how it moves, shared by Sortable and Kanban. The primitive moves
 * nothing on its own: it gives each item the distance to make room in `--sortable-shift`, and the
 * styled parts turn that into motion here, so a list and a board drag alike.
 *
 * The motion is the IVF tracker's: the items that make room slide in 150ms while a drag is open,
 * the copy under the pointer lifts in 150ms, and at the drop the neighbours land on their new
 * places in 200ms on a quint ease-out while the dropped item settles from where it was let go on
 * the kit's spring, its tilt and shadow coming down with it. With reduced motion everything
 * jumps, and only the lifted shadow fades.
 *
 * Written out whole, as Tailwind finds a class only as it reads in the source.
 */
import { tick } from 'svelte';

export const drag = {
	/** The items that make room along a column. */
	shiftY: 'translate-y-(--sortable-shift)',
	/** The items that make room along a row. */
	shiftX: 'translate-x-(--sortable-shift)',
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
		'rounded-[max(calc(var(--row-radius,0.5rem)-2px*var(--corner-scale,1)),var(--pill-radius,0px))] text-ink-subtle transition-ink outline-hidden',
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
	 * gives it in `--sortable-list-shift`, so the last item does not slide past the edge.
	 */
	listRoom: 'in-data-[dragging=true]:transition-[padding] in-data-[dragging=true]:duration-150'
} as const;

/** The quint ease-out of the IVF tracker's row flip: what arrives slows hard into place. */
const LAND_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const LAND_MS = 200;
/**
 * The dropped item settles on the kit's spring (`--ease-spring`, the IVF tracker's soft spring),
 * played short: most of its travel is over by half, and it runs a hair past its place and back.
 * With reduced motion only its shadow fades, on the quick ease-out.
 */
const SETTLE_MS = 320;
const FADE_MS = 150;
const SETTLE_ID = 'drag-settle';

const reducedMotion = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The kit's spring, read off the theme; the quint ease-out where the theme does not carry it. */
function springOf(node: Element) {
	return getComputedStyle(node).getPropertyValue('--ease-spring').trim() || LAND_EASING;
}

/**
 * The copy under the pointer of the root `container`. It is drawn under the body, out of the root,
 * and named after the root's id by `data-drag-overlay`.
 */
function overlayOf(container: HTMLElement) {
	if (!container.id) return null;
	const selector = `[data-drag-overlay="${CSS.escape(container.id)}"]`;
	return container.ownerDocument.querySelector<HTMLElement>(selector);
}

/** How a drawn item stands: its offset by a transform, its tilt and its shadow. */
type Pose = { x: number; y: number; rotate: string; shadow: string };

function poseOf(node: Element): Pose {
	const style = getComputedStyle(node);
	const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
	return { x: matrix.e, y: matrix.f, rotate: style.rotate, shadow: style.boxShadow };
}

/**
 * The look of the copy under the pointer as it is let go: the copy the kit draws (`data-lifted`),
 * or the first thing in an overlay drawn by the app. Read mid-lift too, so a quick drop settles
 * from what was on the screen.
 */
function liftedPose(overlay: HTMLElement) {
	const copy = overlay.querySelector<HTMLElement>('[data-lifted]') ?? overlay.firstElementChild;
	return copy ? poseOf(copy) : null;
}

/**
 * The shadow to settle into. A shadow eased into `none` shrinks its blur and offset to nothing on
 * the way and draws a crisp edge for a few frames (the IVF tracker's lesson): an item at rest
 * without one keeps the lifted layers, only clear.
 */
function restingShadow(rest: string, lifted: string) {
	if (rest !== 'none') return rest;
	return lifted.replace(/(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)/g, 'transparent');
}

/**
 * Runs `keyframes` on `node` with its own CSS transitions held off: a transition sits above an
 * animation in the cascade, and the drop flips the states that ease the shadow (`data-dragging`,
 * the hover), which would take the shadow from the settle halfway.
 */
function settleWith(node: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
	node.getAnimations().forEach((running) => running.id === SETTLE_ID && running.cancel());
	const transition = node.style.transition;
	node.style.transition = 'none';
	const animation = node.animate(keyframes, { ...options, id: SETTLE_ID });
	const restore = () => {
		node.style.transition = transition;
		node.removeEventListener('pointerdown', interrupt, true);
	};
	// Picked up again mid-settle: the pose on the screen is kept for the copy, and the item goes to
	// its place at once, as the drag measures it there.
	const interrupt = () => {
		if (animation.playState !== 'running') return;
		const pose = poseOf(node);
		animation.cancel();
		interrupted.set(node, pose);
		const forget = () => interrupted.delete(node);
		const win = node.ownerDocument.defaultView ?? window;
		win.addEventListener('pointerup', forget, { capture: true, once: true });
		win.addEventListener('pointercancel', forget, { capture: true, once: true });
	};
	node.addEventListener('pointerdown', interrupt, true);
	animation.addEventListener('finish', restore);
	animation.addEventListener('cancel', restore);
	return animation;
}

/** Items picked up again while they settled, with the pose they had then. */
const interrupted = new WeakMap<HTMLElement, Pose>();

/**
 * The dropped item settles from the copy under the pointer into its place: it travels from where
 * it was let go, and its tilt and its shadow come down to rest on the same spring. With reduced
 * motion it is in its place at once, and only the lifted shadow fades.
 */
function settle(node: HTMLElement, dx: number, dy: number, lifted: Pose | null, reduced: boolean) {
	// Read with the transitions off: the drop has just flipped the states that ease them.
	const inline = node.style.transition;
	node.style.transition = 'none';
	const { rotate: restRotate, boxShadow: restShadow } = getComputedStyle(node);
	node.style.transition = inline;
	if (reduced) {
		if (!lifted || lifted.shadow === restShadow) return;
		settleWith(
			node,
			[{ boxShadow: lifted.shadow }, { boxShadow: restingShadow(restShadow, lifted.shadow) }],
			{ duration: FADE_MS, easing: 'ease-out' }
		);
		return;
	}
	if (!lifted && Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
	// It passes over its neighbours on its way, not under them.
	const from: Keyframe = { transform: `translate(${dx}px, ${dy}px)`, zIndex: '10' };
	const to: Keyframe = { transform: 'none', zIndex: '10' };
	if (lifted) {
		Object.assign(from, { rotate: lifted.rotate, boxShadow: lifted.shadow });
		Object.assign(to, { rotate: restRotate, boxShadow: restingShadow(restShadow, lifted.shadow) });
	}
	settleWith(node, [from, to], { duration: SETTLE_MS, easing: springOf(node) });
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
 * after the next tick slides each item that moved from there. The dropped item settles from the
 * copy under the pointer, so it lands from where it was let go, its lift coming down on the way;
 * a cancel takes it back the same way.
 *
 * `prefix` keeps a board to one kind: a column that moves carries its cards, and a card moved
 * with it would slide twice.
 */
export function slideOnDrop(container: HTMLElement | null, draggedKey: string, prefix = '') {
	if (!container) return;
	const reduced = reducedMotion();
	const overlay = overlayOf(container);
	const lifted = overlay ? liftedPose(overlay) : null;
	const before = new Map<string, DOMRect>();
	if (!reduced) {
		for (const [key, node] of keyed(container, prefix))
			before.set(key, node.getBoundingClientRect());
	}
	if (overlay) {
		// The copy's own offset counts: picked up mid-settle, it is still on its way to the pointer.
		const rect = overlay.getBoundingClientRect();
		const shift = lifted ?? { x: 0, y: 0 };
		before.set(
			draggedKey,
			new DOMRect(rect.x + shift.x, rect.y + shift.y, rect.width, rect.height)
		);
	}

	void tick().then(() => {
		for (const [key, node] of keyed(container, prefix)) {
			const from = before.get(key);
			if (!from) continue;
			const to = node.getBoundingClientRect();
			const dx = from.left - to.left;
			const dy = from.top - to.top;
			if (key === draggedKey) {
				settle(node, dx, dy, lifted, reduced);
				continue;
			}
			if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
			node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
				duration: LAND_MS,
				easing: LAND_EASING
			});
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
		const pose = interrupted.get(source);
		if (pose) {
			interrupted.delete(source);
			pickUpMidSettle(source, copy, pose);
		}
		return () => copy.remove();
	};
}

/**
 * A copy of an item picked up again while it settled: it starts from the pose the item had on the
 * screen, offset, tilt and shadow, and goes on to the lift under the pointer on the same spring,
 * so the motion turns instead of starting over. Its own lift transition is held off, as it would
 * take the tilt and the shadow from the animation. Placed after the overlay is: the tick waits
 * for the primitive to paint it.
 */
function pickUpMidSettle(source: HTMLElement, copy: HTMLElement, pose: Pose) {
	if (reducedMotion()) return;
	copy.style.transition = 'none';
	void tick().then(() => {
		const overlay = copy.closest<HTMLElement>('[data-sortable-overlay]');
		if (!overlay || !copy.isConnected) return;
		const slot = source.getBoundingClientRect();
		const at = overlay.getBoundingClientRect();
		const x = slot.left + pose.x - at.left;
		const y = slot.top + pose.y - at.top;
		copy.animate(
			[
				{ transform: `translate(${x}px, ${y}px)`, rotate: pose.rotate, boxShadow: pose.shadow },
				{ transform: 'none' }
			],
			{ duration: SETTLE_MS, easing: springOf(copy), id: SETTLE_ID }
		);
	});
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
