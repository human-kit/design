/**
 * The stop of a Shimmer, one calm idea: the line fades out and fades back in finished. Every
 * part's words leave as a still copy over the line (`--shimmer-out`), then the new line fades in
 * where it now stands (`--shimmer-in`), turning to the ink as it comes. The two never overlap, so
 * two labels are never legible at once, and the line changes its layout only in the gap, when
 * nothing of it shows: nothing slides. The band and the dot fade where they are. Both times live
 * on the root, shorter with reduced motion.
 */

/** A text part of the line before the change: what it showed, and where on screen. */
export type Part = {
	element: HTMLElement;
	copy: HTMLElement;
	text: string;
	x: number;
	y: number;
	width: number;
	opacity: number;
};

// `data-shimmer-part` is for a mark that follows the words, such as a chevron: it crosses with
// them only when they move it.
const PARTS = '[data-shimmer-text],[data-shimmer-label],[data-shimmer-elapsed],[data-shimmer-part]';
const FADE = 'shimmer-fade';
const PASSES = new Set(['shimmer-sweep', 'shimmer-pulse', 'spin']);

/**
 * A time the root sets, in milliseconds. A custom property is read as it was written, and a
 * minifier writes `120ms` as `.12s`.
 */
function timeOf(root: HTMLElement, name: string, fallback: number) {
	const raw = getComputedStyle(root).getPropertyValue(name).trim();
	const value = parseFloat(raw) * (raw.endsWith('ms') ? 1 : 1000);
	return Number.isFinite(value) ? value : fallback;
}

/** The two halves of the crossfade, in milliseconds, as the root sets them. */
export function settleTimes(root: HTMLElement) {
	return { out: timeOf(root, '--shimmer-out', 120), in: timeOf(root, '--shimmer-in', 180) };
}

/** Each text part as it stands before the change: a copy of it, its place and its opacity. */
export function captureParts(root: HTMLElement): Part[] {
	const sweeps = root.getAnimations({ subtree: true });
	return [...root.querySelectorAll<HTMLElement>(PARTS)].map((element) => {
		const rect = element.getBoundingClientRect();
		const copy = element.cloneNode(true) as HTMLElement;
		// The copy's band goes on from where the live one stands, not from the start of a pass.
		const band = sweeps.find((animation) => {
			const effect = animation.effect as KeyframeEffect | null;
			return effect?.target === element && effect.pseudoElement === '::after';
		});
		const at = Number(band?.currentTime ?? 0);
		if (at) copy.style.setProperty('--shimmer-offset', `${-at}ms`);
		return {
			element,
			copy,
			text: element.textContent ?? '',
			x: rect.left,
			y: rect.top,
			width: rect.width,
			opacity: Number(getComputedStyle(element).opacity)
		};
	});
}

/**
 * The crossfade, when the line changes: its words, or the room of an indicator that leaves or
 * comes back. Every part's copy fades out where it stood; every live part waits, unseen, for the
 * copies to be gone, then fades in. A turn caught halfway starts from the opacity it reached.
 */
export function crossfadeParts(root: HTMLElement, before: Part[]) {
	const changed =
		root.querySelector('[data-shimmer-indicator]') !== null ||
		before.some(({ element, text }) => !element.isConnected || element.textContent !== text);
	if (!changed) return;
	const { out } = settleTimes(root);
	// Where the line stands now: new words of another width move a centered line, and each copy
	// stays where its words were on screen rather than going along.
	const box = root.getBoundingClientRect();
	for (const { element, copy, x, y, width, opacity } of before) {
		const stayed = Math.abs(element.getBoundingClientRect().left - x) < 0.5;
		if (element.hasAttribute('data-shimmer-part') && stayed) continue;
		// A copy for the eye: out of the flow, out of the Morph and away from a screen reader.
		for (const name of [
			'data-shimmer-text',
			'data-shimmer-label',
			'data-shimmer-elapsed',
			'data-shimmer-part',
			'id'
		])
			copy.removeAttribute(name);
		copy.setAttribute('aria-hidden', 'true');
		copy.dataset.leaving = '';
		copy.dataset.shimmerGhost = '';
		Object.assign(copy.style, {
			position: 'absolute',
			left: `${x - box.left}px`,
			top: `${y - box.top}px`,
			// As wide as it showed: out of the flow, a cut label would spread to its whole length.
			width: `${width}px`,
			margin: '0',
			pointerEvents: 'none'
		});
		root.append(copy);
		const drop = () => copy.remove();
		copy
			.animate({ opacity: [opacity, 0] }, { duration: out, easing: 'ease-out', fill: 'forwards' })
			.finished.then(drop, drop);

		if (element.isConnected) fadeIn(root, element);
	}
}

/** A live part comes in once the copies are gone. */
function fadeIn(root: HTMLElement, element: HTMLElement) {
	const { out, in: inn } = settleTimes(root);
	for (const animation of element.getAnimations()) if (animation.id === FADE) animation.cancel();
	element.animate(
		{ opacity: [0, 1] },
		{ id: FADE, duration: inn, delay: out, easing: 'ease-out', fill: 'backwards' }
	);
}

/**
 * A part drawn while the crossfade runs, such as the first label of a `Shimmer.Status` that
 * starts again, waits for the copies like the others: false when none is running.
 */
export function joinCrossfade(root: HTMLElement, element: HTMLElement) {
	if (!root.querySelector('[data-shimmer-ghost]')) return false;
	fadeIn(root, element);
	return true;
}

/**
 * Once the band and the dot have faded, their passes run out at once, unseen, so the primitive
 * settles; on again, they go back to their pace. The wait is an empty animation rather than a
 * timer, so it keeps time with the page's animations. Returns it, to cancel on a turn back.
 */
export function runOutPasses(root: HTMLElement, active: boolean) {
	const passes = () =>
		root
			.getAnimations({ subtree: true })
			.filter(
				(animation): animation is CSSAnimation =>
					animation instanceof CSSAnimation && PASSES.has(animation.animationName)
			);
	if (active) {
		for (const animation of passes()) animation.updatePlaybackRate(1);
		return undefined;
	}
	const { out, in: inn } = settleTimes(root);
	const wait = root.animate([], { duration: Math.max(out, inn) });
	wait.finished.then(
		() => {
			for (const animation of passes()) {
				const timing = animation.effect?.getComputedTiming();
				const left = (1 - (timing?.progress ?? 0)) * (Number(timing?.duration) || 0);
				animation.updatePlaybackRate(Math.max(1, left / 40));
			}
		},
		() => {}
	);
	return wait;
}
