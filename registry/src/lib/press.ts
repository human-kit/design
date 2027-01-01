/**
 * A press plays to its end. CSS alone takes the sink back the moment `:active` goes: a quick tap
 * let go before the button had moved, and a panel opening under the finger cut it the same way.
 * So a part with the theme's `press` is marked `data-sunk` as it is pressed, the mark stays until
 * the sink can be seen, and the theme's spring then brings it back.
 *
 * A popup's trigger answers `getBoundingClientRect` with its box at rest from its first press on:
 * its panel is placed from that box, and would be moved on every frame of the way back. It keeps
 * the answer for good, which at rest is the browser's own: a finger lifts before the primitive
 * lets go of `data-pressed`, so no moment of the release says that the way back is over.
 *
 * Imported for what it does, by every part that writes `press`: one set of listeners for the page.
 */

/** How much of the sink a quick tap waits for: enough to be seen, short of keeping it waiting. */
const SEEN = 0.8;

let held: HTMLElement | null = null;

const sinking = (node: Element) =>
	node
		.getAnimations()
		.find(
			(animation) => animation instanceof CSSTransition && animation.transitionProperty === 'scale'
		);

function restingBox(this: Element) {
	const box = Element.prototype.getBoundingClientRect.call(this);
	// 'none' at rest.
	const scale = parseFloat(getComputedStyle(this).scale) || 1;
	const width = box.width / scale;
	const height = box.height / scale;
	// To the layout's unit, 1/64px: the division leaves a hair over or under, which flips the
	// rounding of a panel that lands on half a device pixel.
	const snap = (value: number) => Math.round(value * 64) / 64;
	return new DOMRect(
		snap(box.x - (width - box.width) / 2),
		snap(box.y - (height - box.height) / 2),
		snap(width),
		snap(height)
	);
}

/** Takes the mark off once the sink can be seen, and the theme's spring brings the part back. */
function lift(node: HTMLElement, sink: Animation | undefined) {
	// Pressed again meanwhile: that press ends it.
	if (held === node) return;
	if (sink?.playState === 'running') {
		const end = (sink.effect as KeyframeEffect).getKeyframes().at(-1);
		const deep = parseFloat(String(end?.scale));
		const now = parseFloat(getComputedStyle(node).scale) || 1;
		if (!(1 - now >= SEEN * (1 - deep))) {
			requestAnimationFrame(() => lift(node, sink));
			return;
		}
	}
	delete node.dataset.sunk;
}

function press(target: EventTarget | null) {
	const node = target instanceof Element ? target.closest<HTMLElement>('.press') : null;
	if (!node || node.matches(':disabled, [data-disabled], [aria-disabled="true"], [data-pending]'))
		return;
	held = node;
	node.dataset.sunk = '';
	if (node.hasAttribute('aria-haspopup')) node.getBoundingClientRect = restingBox;
}

/** Lets go: once the sink can be seen, or at once when the press was taken back. */
function release(takenBack = false) {
	const node = held;
	if (!node) return;
	held = null;
	lift(node, takenBack ? undefined : sinking(node));
}

if (typeof document !== 'undefined') {
	// Captured, so a part that stops the event still gives under it.
	const options = { capture: true, passive: true };
	addEventListener(
		'pointerdown',
		(event) => {
			if (event.isPrimary && event.button === 0) press(event.target);
		},
		options
	);
	addEventListener('pointerup', () => release(), options);
	// A scroll or a drag took the pointer: it was no press.
	addEventListener('pointercancel', () => release(true), options);
	addEventListener('dragstart', () => release(true), options);
	addEventListener(
		'keydown',
		(event) => {
			if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
			// A link follows Enter; Space scrolls the page.
			if (event.key === ' ' && event.target instanceof HTMLAnchorElement) return;
			if (event.target instanceof Element && event.target.matches('.press')) press(event.target);
		},
		options
	);
	addEventListener('keyup', () => release(), options);
	addEventListener('blur', () => release(), false);
}
