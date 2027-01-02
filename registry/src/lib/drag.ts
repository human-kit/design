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
	/**
	 * The items that make room along a row. In a row that wraps an item may go to another line, so
	 * the primitive gives both distances; an older one gives only the one along the row.
	 */
	shiftX:
		'translate-x-[var(--sortable-shift-x,var(--sortable-shift))] translate-y-[var(--sortable-shift-y,0px)]',
	/**
	 * The slide, only while a drag is open (the root and each list show `data-dragging`): at the
	 * drop the shifts go away in the same frame as the order changes, and the slide on drop takes
	 * over from there.
	 */
	transition:
		'in-data-[dragging=true]:transition-[translate] in-data-[dragging=true]:duration-150 motion-reduce:transition-none ' +
		// The same time for an item whose own transitions its settle holds off (`settleWith`).
		'in-data-[dragging=true]:[--drag-shift-time:150ms] motion-reduce:[--drag-shift-time:0s]',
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
		'rounded-[max(calc(var(--row-radius,0.5rem)-2px*var(--corner-scale,1)),var(--pill-radius,0px))] corner-control text-ink-subtle transition-ink outline-hidden',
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
/**
 * How long the ground of the dropped item takes to go: it holds while the item crosses its
 * neighbours and is gone as it arrives. The spring's tail lasts longer than what shows of it, and
 * a ground kept to its end read as a row that takes a moment more to land.
 */
const GROUND_MS = 200;
const GROUND_HOLD = 0.4;

const reducedMotion = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The kit's spring, read off the theme; the quint ease-out where the theme does not carry it. */
function springOf(node: Element) {
	return getComputedStyle(node).getPropertyValue('--ease-spring').trim() || LAND_EASING;
}

/** How a drawn item stands: its tilt in degrees and its shadow. */
type Pose = { angle: number; shadow: string };

/** An angle of the `rotate` property in degrees: 0 for `none` or a turn about another axis. */
function degreesOf(rotate: string) {
	const match = /^(-?[\d.]+)(deg|rad|grad|turn)$/.exec(rotate.trim());
	if (!match) return 0;
	const value = parseFloat(match[1]);
	const perDegree = { deg: 1, rad: 180 / Math.PI, grad: 0.9, turn: 360 }[match[2]] ?? 1;
	return value * perDegree;
}

/** The pose of the copy under the pointer, which tilts through the `rotate` property. */
function liftedPose(copy: Element): Pose {
	const style = getComputedStyle(copy);
	return { angle: degreesOf(style.rotate), shadow: style.boxShadow };
}

/** The pose of an item mid-settle, which tilts in its `transform`. */
function settlingPose(node: Element): Pose {
	const style = getComputedStyle(node);
	const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
	return {
		angle: (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI + degreesOf(style.rotate),
		shadow: style.boxShadow
	};
}

/** The copies under the pointer that the kit draws, by the item they copy. */
const copies = new WeakMap<HTMLElement, HTMLElement>();

/** The settle running on `node`, if any. */
function settling(node: HTMLElement) {
	return node.getAnimations().find((running) => running.id === SETTLE_ID);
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
 * The inline `transition` an item had before a settle took it, and the settle that holds it now. A
 * cancelled settle says so a frame later, when the next one may already hold the item.
 */
const held = new WeakMap<HTMLElement, { own: string; by: Animation }>();

/**
 * Runs `keyframes` on `node` with its own CSS transitions held off: a transition sits above an
 * animation in the cascade, and the drop flips the states that ease the shadow (`data-dragging`,
 * the hover), which would take the shadow from the settle halfway. All but the slide that makes
 * room (`drag.transition`): the next drag may open while the item is still settling.
 */
function settleWith(node: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
	settling(node)?.cancel();
	const own = held.get(node)?.own ?? node.style.transition;
	node.style.transition =
		'translate var(--drag-shift-time, 0s) var(--default-transition-timing-function, ease)';
	const animation = node.animate(keyframes, { ...options, id: SETTLE_ID });
	held.set(node, { own, by: animation });
	const restore = () => {
		if (held.get(node)?.by !== animation) return;
		node.style.transition = own;
		held.delete(node);
	};
	animation.addEventListener('finish', restore);
	animation.addEventListener('cancel', restore);
	return animation;
}

/**
 * The dropped item settles from the copy under the pointer into its place: it travels from where
 * it was let go, and its tilt and its shadow come down to rest on the same spring. With reduced
 * motion it is in its place at once, and only the lifted shadow fades.
 *
 * The travel and the tilt are both in `transform`: the drag measures an item without its own
 * transform, so an item picked up again mid-settle is measured at its place, and keeps moving
 * under the finger until the copy takes over. The `rotate` property would still count.
 */
function settle(
	node: HTMLElement,
	dx: number,
	dy: number,
	lifted: Pose | null,
	ground: string,
	reduced: boolean
) {
	// Read with the transitions off: the drop has just flipped the states that ease them.
	const inline = node.style.transition;
	node.style.transition = 'none';
	const {
		rotate: restRotate,
		boxShadow: restShadow,
		backgroundColor: restGround
	} = getComputedStyle(node);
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
	const tilt = lifted ? lifted.angle - degreesOf(restRotate) : 0;
	if (!lifted && Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
	// It passes over its neighbours on its way, not under them. A part that is see-through at rest
	// keeps the ground it was carried on meanwhile, so the two do not read through each other.
	const from: Keyframe = {
		transform: `translate(${dx}px, ${dy}px) rotate(${tilt}deg)`,
		zIndex: '10'
	};
	const to: Keyframe = { transform: 'none', zIndex: '10' };
	if (lifted) {
		from.boxShadow = lifted.shadow;
		to.boxShadow = restingShadow(restShadow, lifted.shadow);
	}
	const animation = settleWith(node, [from, to], { duration: SETTLE_MS, easing: springOf(node) });
	// To whatever it has by then, the hover's grey included: no last keyframe.
	const carried =
		ground === restGround
			? null
			: node.animate(
					[
						{ backgroundColor: ground },
						{ backgroundColor: ground, offset: GROUND_HOLD, easing: 'ease-out' },
						{}
					],
					GROUND_MS
				);
	node.setAttribute('data-settling', '');
	const landed = () => {
		carried?.cancel();
		if (!settling(node)) node.removeAttribute('data-settling');
	};
	animation.addEventListener('finish', landed);
	animation.addEventListener('cancel', landed);
	return animation;
}

/** How much of what shows of an item a clipping box may cut before the item needs a stand-in. */
const CLIP_SHARE = 0.25;

/**
 * Whether a box around `node` that clips what it holds would cut a good part of `rect`, of what
 * of it is on the screen.
 */
function clipped(node: Element, rect: DOMRect) {
	const { body, documentElement } = node.ownerDocument;
	const area = (width: number, height: number) => Math.max(0, width) * Math.max(0, height);
	const left = Math.max(rect.left, 0);
	const top = Math.max(rect.top, 0);
	const right = Math.min(rect.right, documentElement.clientWidth);
	const bottom = Math.min(rect.bottom, documentElement.clientHeight);
	const seen = area(right - left, bottom - top);
	for (let box = node.parentElement; box && box !== body; box = box.parentElement) {
		const { overflowX, overflowY, contentVisibility, contain } = getComputedStyle(box);
		const clips =
			overflowX !== 'visible' ||
			overflowY !== 'visible' ||
			contentVisibility === 'auto' ||
			/paint|strict|content/.test(contain ?? '');
		if (!clips) continue;
		const bounds = box.getBoundingClientRect();
		const kept = area(
			Math.min(right, bounds.right) - Math.max(left, bounds.left),
			Math.min(bottom, bounds.bottom) - Math.max(top, bounds.top)
		);
		if (kept < seen * (1 - CLIP_SHARE)) return true;
	}
	return false;
}

/** The stand-ins that settle in place of an item, by that item. */
const stands = new WeakMap<HTMLElement, HTMLElement>();

/**
 * An item let go outside what clips it (a board scrolls, so it clips) would vanish there and
 * slide in from the edge. A stand-in under the body settles in its place, where nothing cuts it,
 * and the item shows once it has landed.
 */
function settleOver(
	container: HTMLElement,
	node: HTMLElement,
	dx: number,
	dy: number,
	lifted: Pose | null,
	ground: string
) {
	const doc = node.ownerDocument;
	const scope = overlayScope(container);
	const layer = doc.createElement('div');
	layer.setAttribute('aria-hidden', 'true');
	layer.setAttribute('data-drag-stand-in', '');
	layer.inert = true;
	if (scope.dark) layer.className = 'dark';
	if (scope.density) layer.dataset.density = scope.density;
	if (scope.dir) layer.dir = scope.dir;
	layer.style.cssText = 'position:fixed;z-index:50;pointer-events:none;display:grid';
	// Follows the item: the focus that returns to it, or the user, may scroll meanwhile.
	const place = () => {
		const { left, top, width, height } = node.getBoundingClientRect();
		Object.assign(layer.style, {
			left: `${left}px`,
			top: `${top}px`,
			width: `${width}px`,
			height: `${height}px`
		});
	};
	const stand = cloneItem(node);
	place();
	layer.append(stand);
	doc.body.append(layer);
	const flight = settle(stand, dx, dy, lifted, ground, false);
	if (!flight) return layer.remove();
	stands.set(node, stand);
	const hidden = node.animate([{ opacity: 0 }, { opacity: 0 }], {
		duration: SETTLE_MS,
		id: SETTLE_ID
	});
	const follow = () => {
		if (!layer.isConnected) return;
		place();
		requestAnimationFrame(follow);
	};
	requestAnimationFrame(follow);
	const land = () => {
		layer.remove();
		if (stands.get(node) === stand) stands.delete(node);
	};
	for (const animation of [flight, hidden]) {
		animation.addEventListener('finish', land);
		animation.addEventListener('cancel', land);
	}
}
/**
 * Where the copy under the pointer takes its look from, now that it is drawn under the body: the
 * density, the dark theme and the direction that an ancestor of the root forces on what it holds.
 * Variables an ancestor sets itself (`style="--row-radius: …"`) stay behind, as for every overlay
 * of the kit.
 */
export function overlayScope(root: HTMLElement | null | undefined) {
	return {
		density: root?.closest<HTMLElement>('[data-density]')?.dataset.density,
		dark: !!root?.closest('.dark'),
		dir: root && getComputedStyle(root).direction === 'rtl' ? ('rtl' as const) : undefined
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
 * Call it from `onDragEnd`, which comes before the page changes, with its `dropRect`: it reads the
 * places at once, and after the next tick slides each item that moved from there. The dropped
 * item settles from `dropRect`, the last rect of the copy under the pointer, so it lands from
 * where it was let go, its lift coming down on the way; a cancel takes it back the same way.
 *
 * `prefix` keeps a board to one kind: a column that moves carries its cards, and a card moved
 * with it would slide twice.
 */
export function slideOnDrop(
	container: HTMLElement | null,
	draggedKey: string,
	dropRect: DOMRect | null,
	prefix = ''
) {
	if (!container) return;
	const reduced = reducedMotion();
	const items = keyed(container, prefix);
	const dragged = items.get(draggedKey);
	const copy = dragged && copies.get(dragged);
	const lifted = copy?.isConnected ? liftedPose(copy) : null;
	// A copy the app draws is not known here: the item itself has the ground of a carried one.
	const carried = copy?.isConnected ? copy : dragged;
	const ground = carried ? getComputedStyle(carried).backgroundColor : '';
	const before = new Map<string, DOMRect>();
	if (!reduced) {
		for (const [key, node] of items) before.set(key, node.getBoundingClientRect());
	}
	if (dropRect) before.set(draggedKey, dropRect);

	void tick().then(() => {
		for (const [key, node] of keyed(container, prefix)) {
			const from = before.get(key);
			if (!from) continue;
			// From a settle of its own that still runs, it goes on from the drop, not from there.
			if (key === draggedKey) settling(node)?.cancel();
			const to = node.getBoundingClientRect();
			// By the centres: the box of a tilted copy is a little larger than the item.
			const dx = from.left + from.width / 2 - (to.left + to.width / 2);
			const dy = from.top + from.height / 2 - (to.top + to.height / 2);
			if (key === draggedKey) {
				const start = new DOMRect(to.x + dx, to.y + dy, to.width, to.height);
				if (!reduced && clipped(node, start) && !clipped(node, to)) {
					settleOver(container, node, dx, dy, lifted, ground);
				} else settle(node, dx, dy, lifted, ground, reduced);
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
	'data-pressed',
	'data-drop-position',
	'data-settling'
];

/**
 * The markup of an item as it is drawn, for a copy of it. Inline styles stay, as parts draw with
 * them (a checkbox hides its native input so), but for the variables of the drag.
 */
function cloneItem(source: HTMLElement) {
	const copy = source.cloneNode(true) as HTMLElement;
	for (const element of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
		for (const name of COPY_DROPPED) element.removeAttribute(name);
		// A checked radio that keeps its name would take the check from the original.
		if (element.tagName === 'INPUT') element.removeAttribute('name');
		for (const property of Array.from(element.style ?? [])) {
			if (property.startsWith('--sortable-')) element.style.removeProperty(property);
		}
	}
	copy.style.margin = '0';
	return copy;
}

/**
 * An attachment that fills the overlay with a copy of the item under drag: the same markup and
 * the same classes, marked `data-lifted` so the item's own recipe draws it raised. The copy is
 * inert and hidden from assistive technology, as the overlay around it is.
 */
export function copyOf(source: HTMLElement | null | undefined) {
	return (node: HTMLElement) => {
		if (!source) return;
		const copy = cloneItem(source);
		copy.setAttribute('data-lifted', '');
		copy.style.width = '100%';
		copy.style.height = '100%';
		node.append(copy);
		copies.set(source, copy);
		if (settling(source)) pickUpMidSettle(source, copy);
		return () => {
			copy.remove();
			if (copies.get(source) === copy) copies.delete(source);
		};
	};
}

/**
 * A copy of an item picked up again while it settled. The item was never stopped: the drag
 * measures it without its transform, and the copy appears where the item is drawn. The copy
 * starts from the item's pose there, its tilt and its shadow, and goes on to the lift on the same
 * spring, so the motion turns instead of starting over. Its own lift transition is held off, as
 * it would take the tilt and the shadow from the animation.
 *
 * The box of the tilted item is a little larger than the item, and the copy is placed in it: it
 * keeps the item's size, in the middle of that box, so it does not grow at the pickup.
 */
function pickUpMidSettle(source: HTMLElement, copy: HTMLElement) {
	if (reducedMotion()) return;
	// What is on the screen: the item, or the stand-in that flies for it.
	const drawn = stands.get(source) ?? source;
	const pose = settlingPose(drawn);
	const at = drawn.getBoundingClientRect();
	const box = source.getBoundingClientRect();
	const dx = at.x + at.width / 2 - (box.x + box.width / 2);
	const dy = at.y + at.height / 2 - (box.y + box.height / 2);
	// The copy takes over from the stand-in.
	if (drawn !== source) settling(source)?.cancel();
	const width = source.offsetWidth;
	const height = source.offsetHeight;
	copy.style.width = `${width}px`;
	copy.style.height = `${height}px`;
	copy.style.margin = `${(box.height - height) / 2}px ${(box.width - width) / 2}px`;
	copy.style.transition = 'none';
	copy.animate(
		[{ translate: `${dx}px ${dy}px`, rotate: `${pose.angle}deg`, boxShadow: pose.shadow }, {}],
		{ duration: SETTLE_MS, easing: springOf(copy), id: SETTLE_ID }
	);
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
