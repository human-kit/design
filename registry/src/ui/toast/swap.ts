/**
 * A toast that changes in place, as a promise's from loading to done: one motion. The old icon
 * and words cross over to the new ones, and the box eases from its old height to the new one.
 *
 * The new layout is drawn at once; only its picture moves. The card is scaled on its anchored
 * edge from the old height, and what it holds is scaled back, riding its top edge, so nothing is
 * laid out on any frame. The corners are rounded the more the shorter the card is drawn.
 */

type Held = { node: HTMLElement; left: number; top: number; width: number };
type Shown = { height: number; said: string; parts: Held[] };

const DURATION = 300;
// The old leaves before the new is much seen, so two texts are never read on each other.
const LEAVE = 120;
const ARRIVE = { duration: 200, delay: 90, easing: 'ease-out', fill: 'backwards' } as const;
const STEPS = 20;
const memory = new WeakMap<HTMLElement, Shown>();

// What changes with the message: its mark and its words. The close button stays.
const PARTS = '[data-toast-mark], [data-toast-words]';

function take(root: HTMLElement, said: string): Shown {
	return {
		height: root.offsetHeight,
		said,
		parts: [...root.querySelectorAll<HTMLElement>(PARTS)].map((node) => ({
			// A copy to fade out later, out of the way of everything that reads the toast.
			node: copyOf(node),
			left: node.offsetLeft,
			top: node.offsetTop,
			width: node.offsetWidth
		}))
	};
}

function copyOf(node: HTMLElement) {
	const copy = node.cloneNode(true) as HTMLElement;
	const mark = 'toastMark' in node.dataset;
	for (const part of [copy, ...copy.querySelectorAll('*')]) {
		for (const name of [...part.getAttributeNames()]) {
			if (name === 'id' || name.startsWith('data-toast')) part.removeAttribute(name);
		}
	}
	if (mark) copy.setAttribute('data-gone-mark', '');
	copy.setAttribute('aria-hidden', 'true');
	copy.inert = true;
	return copy;
}

/** Faded out: the mark also shrinks, to cross over; words only blur, as scaled they slide. */
function faded(node: HTMLElement, still: boolean): Keyframe {
	if (still) return { opacity: 0 };
	const mark = 'toastMark' in node.dataset || node.hasAttribute('data-gone-mark');
	return { opacity: 0, filter: 'blur(3px)', ...(mark ? { scale: 0.6 } : {}) };
}

/** The old mark and words, fading where they stood, over the new ones. */
function leave(root: HTMLElement, parts: Held[], still: boolean) {
	return parts.map(({ node, left, top, width }) => {
		Object.assign(node.style, {
			position: 'absolute',
			left: `${left}px`,
			top: `${top}px`,
			width: `${width}px`,
			margin: '0',
			pointerEvents: 'none'
		});
		root.append(node);
		const animation = node.animate([{ opacity: 1 }, faded(node, still)], {
			duration: LEAVE,
			easing: 'ease-out',
			fill: 'forwards'
		});
		animation.finished.then(
			() => node.remove(),
			() => node.remove()
		);
		return { node, top };
	});
}

function resize(root: HTMLElement, from: number, riders: { node: HTMLElement; top: number }[]) {
	const height = root.offsetHeight;
	if (!height || Math.abs(height - from) < 1) return;
	const start = from / height;
	const radius = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0;
	// Each frame's scale, sampled: the parts scaled back have to match it all the way through.
	const scales = Array.from({ length: STEPS + 1 }, (_, step) => {
		const eased = 1 - (1 - step / STEPS) ** 4;
		return start + (1 - start) * eased;
	});
	const timing = { duration: DURATION };
	// Added to the card's own transform, which places it in the stack.
	root.animate(
		scales.map((scale) => ({ transform: `scaleY(${scale})` })),
		{ ...timing, composite: 'add' }
	);
	root.animate(
		scales.map((scale) => ({ borderRadius: `${radius}px / ${radius / scale}px` })),
		timing
	);
	for (const { node, top } of riders) {
		node.animate(
			scales.map((scale) => ({
				transformOrigin: '50% 0',
				transform: `translateY(${top * (1 / scale - 1)}px) scaleY(${1 / scale})`
			})),
			timing
		);
	}
}

/**
 * Put it on the toast's card with what it says (`{@attach swap(said)}`): it moves each time that
 * changes. Reduced motion keeps the fade alone.
 */
export function swap(said: string) {
	return (root: HTMLElement) => {
		const before = memory.get(root);
		if (before && before.said !== said) {
			const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
			// Behind the front one its words are hidden, and it keeps the front one's height.
			const seen = root.hasAttribute('data-front') || root.hasAttribute('data-expanded');
			if (seen) {
				const old = leave(root, before.parts, still);
				const parts = [...root.querySelectorAll<HTMLElement>(PARTS)];
				for (const node of parts) node.animate([faded(node, still), {}], ARRIVE);
				if (!still) {
					const rest = [...root.children].filter(
						(node): node is HTMLElement =>
							node instanceof HTMLElement && !old.some((part) => part.node === node)
					);
					resize(root, before.height, [
						...old,
						...rest.map((node) => ({ node, top: node.offsetTop }))
					]);
				}
			}
		}
		memory.set(root, take(root, said));
	};
}
