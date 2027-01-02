/**
 * A thumb that a finger, a pen or the mouse drags, as on iOS: the switch's, and the chip of a
 * segmented set. It follows 1:1 from where it was grabbed, stops dead at both ends, and let go it
 * goes where the throw points, on the kit's spring with the speed of the hand, inside the same
 * ends. A move writes the thumb's `translate` and nothing else that would lay the page out.
 *
 * The value is set once, by a click on the control itself: `disabled`, a controlled value that
 * refuses, the form and the events are the primitive's, as for a tap.
 */
import { tick } from 'svelte';
import {
	project,
	reducedMotion,
	springEasing,
	springOf,
	springTo,
	trackVelocity
} from '@registry/lib/motion';

/** How far a pointer moves before it is a drag and not a tap. */
const SLACK = { mouse: 4, touch: 6 };
/** How far inside a strip that scrolls the chip is held: the length of its fade. */
const EDGE = 12;
/** What a hand throws stops sooner than what it scrolls. */
const DECELERATION = 0.99;
/** What says that a control takes no new value. */
const FROZEN = '[data-disabled], [data-readonly], [aria-disabled="true"], :disabled';

type Drag = {
	/** The distance across from where the drag began, past the slack: nothing jumps. */
	move: (dx: number) => void;
	/** Let go at `velocity`, in px a second. */
	release: (velocity: number) => void;
	/** The browser took the pointer: everything as before. */
	cancel: () => void;
};

/**
 * `start` answers a pointer that goes down: nothing where no drag begins, else what begins one
 * once the pointer has left the slack.
 */
function draggable(
	surface: HTMLElement,
	start: (event: PointerEvent) => (() => Drag) | null | undefined
) {
	let stop: (() => void) | undefined;

	const down = (event: PointerEvent) => {
		if (!event.isPrimary || event.button !== 0) return;
		const begin = start(event);
		if (!begin) return;
		stop?.();

		const { pointerId, clientX } = event;
		const slack = event.pointerType === 'touch' ? SLACK.touch : SLACK.mouse;
		const speed = trackVelocity();
		speed.add(clientX);
		let drag: Drag | undefined;
		// Where the pointer was when it left the slack.
		let origin = clientX;

		const move = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			speed.add(event.clientX);
			if (!drag) {
				if (Math.abs(event.clientX - clientX) < slack) return;
				origin += slack * Math.sign(event.clientX - clientX);
				surface.setPointerCapture(pointerId);
				surface.setAttribute('data-dragging', '');
				drag = begin();
			}
			drag.move(event.clientX - origin);
		};
		const up = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			const ran = drag;
			done();
			if (!ran) return;
			swallowClick();
			// A finger that stopped before it let go throws nothing.
			speed.add(event.clientX);
			ran.release(speed.get());
		};
		const cancel = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			const ran = drag;
			done();
			ran?.cancel();
		};
		const done = () => {
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('pointercancel', cancel);
			surface.removeAttribute('data-dragging');
			drag = stop = undefined;
		};
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', cancel);
		stop = done;
	};

	surface.addEventListener('pointerdown', down);
	return () => {
		stop?.();
		surface.removeEventListener('pointerdown', down);
	};
}

/** The click that the browser sends after a drag is not a tap. */
function swallowClick() {
	const swallow = (event: Event) => {
		event.preventDefault();
		event.stopImmediatePropagation();
	};
	addEventListener('click', swallow, { capture: true, once: true });
	setTimeout(() => removeEventListener('click', swallow, true));
}

/** Clicks `control`, once the click of the drag is gone, and waits for the page to answer. */
async function choose(control: HTMLElement | undefined) {
	await new Promise((resolve) => setTimeout(resolve));
	control?.click();
	await tick();
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Lets the styles of `node` jump to where they are now, with none of its transitions. */
function jump(node: HTMLElement, properties: string[]) {
	node.style.transitionProperty = 'none';
	for (const property of properties) node.style.removeProperty(property);
	// Read, so that the jump is over before the transitions come back.
	void node.offsetWidth;
	node.style.removeProperty('transition-property');
}

/**
 * The way from `from` to where `node` now rests, on the spring, as a `transform`: the rest stays
 * the stylesheet's, and a change on the way moves the rest under it. `min` and `max` are the ends,
 * off that rest: the spring's overshoot and the speed of the hand stop there.
 */
function land(node: HTMLElement, from: number, velocity: number, min: number, max: number) {
	springTo(node, {
		from,
		to: 0,
		velocity,
		spring: 'throw',
		style: (value) => {
			const x = clamp(value, Math.min(min, 0), Math.max(max, 0));
			return { transform: x ? `translateX(${x}px)` : 'none' };
		}
	});
}

/** Where a flight to its place left `node`, off that place. It is held there. */
function caught(node: HTMLElement) {
	const off = springOf(node)?.stop().value ?? 0;
	node.style.removeProperty('transform');
	return off;
}

/** Brings `segment` into the part of `list` that shows, if the strip has moved off it. */
function reveal(list: HTMLElement, segment: HTMLElement | undefined) {
	if (!segment) return;
	const before = segment.offsetLeft - list.scrollLeft;
	const after = before + segment.offsetWidth - list.clientWidth;
	const left = before < 0 ? before - EDGE : after > 0 ? after + EDGE : 0;
	if (left) list.scrollBy({ left, behavior: reducedMotion() ? 'instant' : 'smooth' });
}

/** The thumb of a switch, whose track takes the colour of the side that the thumb is nearer. */
export function draggableSwitch(root: HTMLElement) {
	return draggable(root, () => {
		const thumb = root.querySelector<HTMLElement>('[data-switch-thumb]');
		if (!thumb || root.matches(FROZEN)) return null;

		return () => {
			// Towards "on": right, or left in a page read from the right.
			const sign = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
			// The thumb's place with no translation is the "off" side.
			const drawn =
				thumb.getBoundingClientRect().left - root.getBoundingClientRect().left - thumb.offsetLeft;
			caught(thumb);
			thumb.style.transitionProperty = 'width';
			// Its gap round the thumb is the same on every side: from end to end of the inside.
			const inside = root.clientWidth - 2 * thumb.offsetTop;
			const travel = () => inside - thumb.offsetWidth;
			let at = drawn * sign;
			let lit: boolean | undefined;

			const put = () => {
				// A pressed thumb grows while it is held: `100%` is its width as drawn, thus the far end
				// stays an end with nothing more written.
				thumb.style.translate =
					sign > 0
						? `min(${at}px, calc(${inside}px - 100%))`
						: `max(${-at}px, calc(100% - ${inside}px))`;
				// The track takes the side's colour as the thumb passes the middle, once, on its own ease.
				const on = at > travel() / 2;
				if (on === lit) return;
				lit = on;
				root.style.backgroundColor = on ? 'var(--primary)' : 'var(--track-strong)';
			};
			const settle = async (control: HTMLElement | undefined, velocity: number) => {
				await choose(control);
				// Where the thumb rests now: the new side, or the old one when the value was refused.
				jump(thumb, ['translate']);
				const rest = thumb.getBoundingClientRect().left - root.getBoundingClientRect().left;
				root.style.removeProperty('background-color');
				// The off side is where the thumb sits with no translation.
				const ends = [thumb.offsetLeft, thumb.offsetLeft + travel() * sign].sort((a, b) => a - b);
				const from = at * sign + thumb.offsetLeft - rest;
				land(thumb, from, velocity, ends[0] - rest, ends[1] - rest);
			};
			put();

			return {
				move: (dx) => {
					at = clamp(drawn * sign + dx * sign, 0, travel());
					put();
				},
				release: (velocity) => {
					const on = at + project(velocity * sign, DECELERATION) > travel() / 2;
					const checked = root.getAttribute('aria-checked') === 'true';
					void settle(on === checked ? undefined : root, velocity);
				},
				cancel: () => void settle(undefined, 0)
			};
		};
	});
}

/**
 * The chip of a segmented set in a row: `chip` slides under the `segments` of `list`, at the width
 * it was grabbed at, and takes the width of its new place as it lands. A drag begins on the chosen segment alone; a disabled one is
 * passed over. In a strip that scrolls, the chip stops at the edge of what shows and the strip
 * goes on under it.
 */
export function draggableChip(list: HTMLElement, chipSelector: string, segments: string) {
	return draggable(list, (event) => {
		const chip = list.querySelector<HTMLElement>(chipSelector);
		const all = [...list.querySelectorAll<HTMLElement>(segments)];
		const chosen = all.find((segment) => segment.hasAttribute('data-selected'));
		if (!chip || !chosen || list.matches(`${FROZEN}, [data-orientation="vertical"]`)) return null;
		if (chosen.matches(FROZEN)) return null;

		// On the chosen segment, or on the chip itself while it is still on its way there.
		const { left, right } = chip.getBoundingClientRect();
		const onChip = !!springOf(chip) && event.clientX >= left && event.clientX <= right;
		if (!onChip && !chosen.contains(event.target as Node)) return null;

		return () => {
			const stops = all
				.filter((segment) => !segment.matches(FROZEN))
				.sort((a, b) => a.offsetLeft - b.offsetLeft);
			const first = stops[0];
			const last = stops[stops.length - 1];
			let at = chip.offsetLeft + caught(chip);
			const start = at;
			for (const animation of chip.getAnimations()) animation.cancel();
			chip.style.transitionProperty = 'scale, opacity';
			// What it is translated from, and its width until it lands.
			const base = chip.offsetLeft;
			const width = chip.offsetWidth;
			// The ends of the rail.
			const head = first.offsetLeft;
			const tail = last.offsetLeft + last.offsetWidth;
			// Held, it stays a little smaller, as on iOS.
			if (!reducedMotion()) chip.style.scale = 'var(--press-scale)';

			// A strip with more than fits runs from `least` to `most`, below zero when read from the
			// right. The finger's place is kept in the part that shows, which the scrolling leaves be.
			const span = list.scrollWidth - list.clientWidth;
			const rtl = getComputedStyle(list).direction === 'rtl';
			const [least, most] = rtl ? [-span, 0] : [0, span];
			const seen = start - list.scrollLeft;
			let asked = seen;
			let frame = 0;

			/** Draws the chip, and says how far past an edge of the strip the finger asks for it. */
			const place = () => {
				let shown = asked;
				if (span > 1) {
					const min = Math.min(EDGE, list.scrollLeft - least);
					const max = list.clientWidth - width - Math.min(EDGE, most - list.scrollLeft);
					shown = Math.min(Math.max(asked, min), max);
				}
				at = clamp(shown + list.scrollLeft, head, Math.max(head, tail - width));
				chip.style.translate = `${at - base}px`;
				return asked - shown;
			};
			// Held past an edge, the strip scrolls, faster the further the finger goes.
			const scroll = () => {
				frame = 0;
				const past = place();
				const from = list.scrollLeft;
				list.scrollLeft += Math.sign(past) * Math.min(Math.max(Math.abs(past) / 5, 1), 12);
				if (!past || list.scrollLeft === from) return;
				place();
				frame = requestAnimationFrame(scroll);
			};
			const settle = async (to: HTMLElement | undefined, velocity: number) => {
				cancelAnimationFrame(frame);
				const focused = list.contains(document.activeElement);
				await choose(to === chosen ? undefined : to);
				if (focused && to?.hasAttribute('data-selected')) to.focus({ preventScroll: true });
				// The chip is measured again in the next frame.
				await new Promise(requestAnimationFrame);
				await tick();
				jump(chip, ['translate']);
				chip.style.removeProperty('scale');
				// Where the chip rests now: the new segment, or the old one when the value was refused.
				const { offsetLeft, offsetWidth } = chip;
				if (!reducedMotion() && width !== offsetWidth) {
					const widths = [{ width: `${width}px` }, { width: `${offsetWidth}px` }];
					chip.animate(widths, springEasing('snappy'));
				}
				const widest = Math.max(width, offsetWidth);
				land(chip, at - offsetLeft, velocity, head - offsetLeft, tail - widest - offsetLeft);
				reveal(
					list,
					all.find((segment) => segment.hasAttribute('data-selected'))
				);
			};
			place();

			return {
				move: (dx) => {
					asked = seen + dx;
					if (place() && !frame) frame = requestAnimationFrame(scroll);
				},
				release: (velocity) => {
					const aim = at + width / 2 + project(velocity, DECELERATION);
					const distance = (stop: HTMLElement) =>
						Math.abs(stop.offsetLeft + stop.offsetWidth / 2 - aim);
					void settle(
						stops.reduce((best, stop) => (distance(stop) < distance(best) ? stop : best)),
						velocity
					);
				},
				cancel: () => void settle(undefined, 0)
			};
		};
	});
}
