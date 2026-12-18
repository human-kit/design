import { MORPH_EASING } from '@registry/ui/morph';

/**
 * The settle of a Shimmer: what eases when `active` turns, on top of the Morph that eases the
 * line's width. The sweep, the dot's breath and the spinner's turn run out their pass quickly
 * instead of stopping where they are, so the band leaves the text and the dot comes to rest; the
 * primitive settles at the end of that pass. A label the change rewrote ("Thinking" to "Thought
 * for") crossfades: the old words blur and rise out, the new ones rise in.
 */

/** How long the running pass takes to finish once the work stops, in milliseconds. */
export const SETTLE_FINISH = 200;
/** The width of the line and the crossfade of its words, in milliseconds. */
export const SETTLE_DURATION = 350;
/**
 * The curve of the line's width: the kit's glide (`--ease-glide`), gentler at the start than the
 * Morph's strong ease-out, so a width that changes by a word does not leap on the first frame.
 */
export const SETTLE_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';

const PASSES = new Set(['shimmer-sweep', 'shimmer-pulse', 'spin']);

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function passesOf(root: HTMLElement) {
	return root
		.getAnimations({ subtree: true })
		.filter(
			(animation): animation is CSSAnimation =>
				animation instanceof CSSAnimation && PASSES.has(animation.animationName)
		);
}

/**
 * Off, each pass in progress speeds up to end within `SETTLE_FINISH`; on again, it goes back to
 * its pace from where it stands, so a stop caught halfway is taken back without a jump.
 */
export function finishPasses(root: HTMLElement, active: boolean) {
	for (const animation of passesOf(root)) {
		if (active) {
			animation.updatePlaybackRate(1);
			continue;
		}
		const timing = animation.effect?.getComputedTiming();
		const duration = Number(timing?.duration) || 0;
		const left = (1 - (timing?.progress ?? 0)) * duration;
		animation.updatePlaybackRate(Math.max(1, left / SETTLE_FINISH));
	}
}

export type TextPlace = {
	element: HTMLElement;
	text: string;
	/** Where the words stood in the line, from its start. */
	x: number;
	y: number;
	color: string;
};

/** The words of each text part before the change, where they stand and in which ink. */
export function captureTexts(root: HTMLElement): TextPlace[] {
	const box = root.getBoundingClientRect();
	return [...root.querySelectorAll<HTMLElement>('[data-shimmer-text]')].map((element) => {
		const rect = element.getBoundingClientRect();
		return {
			element,
			text: element.textContent ?? '',
			x: rect.left - box.left,
			y: rect.top - box.top,
			color: getComputedStyle(element).color
		};
	});
}

/**
 * Crossfades every text part whose words changed: a copy of the old words over the line blurs and
 * rises out, the new words rise in from a light blur a beat later. With reduced motion, a short
 * fade only.
 */
export function crossfadeTexts(root: HTMLElement, before: TextPlace[]) {
	const reduced = reducedMotion();
	for (const { element, text, x, y, color } of before) {
		if (!element.isConnected || element.textContent === text) continue;
		// A copy for the eye: out of the flow, out of the Morph and away from a screen reader.
		const ghost = document.createElement('span');
		ghost.textContent = text;
		ghost.setAttribute('aria-hidden', 'true');
		ghost.dataset.leaving = '';
		ghost.dataset.shimmerGhost = '';
		Object.assign(ghost.style, {
			position: 'absolute',
			left: `${x}px`,
			top: `${y}px`,
			whiteSpace: 'nowrap',
			pointerEvents: 'none',
			color
		});
		root.append(ghost);
		const out = reduced
			? { opacity: [1, 0] }
			: { opacity: [1, 0], filter: ['blur(0)', 'blur(2px)'], translate: ['0 0', '0 -0.25em'] };
		const drop = () => ghost.remove();
		ghost
			.animate(out, { duration: reduced ? 150 : 180, easing: 'ease-out', fill: 'forwards' })
			.finished.then(drop, drop);
		const inn = reduced
			? { opacity: [0, 1] }
			: { opacity: [0, 1], filter: ['blur(2px)', 'blur(0)'], translate: ['0 0.3em', '0 0'] };
		element.animate(inn, {
			duration: reduced ? 150 : SETTLE_DURATION - 30,
			delay: reduced ? 0 : 80,
			easing: MORPH_EASING,
			fill: 'backwards'
		});
	}
}
