/** How long after a release a second tap still counts as part of the same gesture. */
const GAP_MS = 350;
/** How far from the first tap the second may land: about a fingertip. */
const SLOP_PX = 40;

/**
 * An attachment for a drawer's panel. The curtain lets presses through while the panel leaves, so
 * that a tap meant for the page is not lost in the fade. The second tap of a double tap is not one:
 * it lands where the first did, moments later, on something the user could not have aimed at. It
 * is dropped whole, its touch and its click or double click included. Once the panel is gone
 * nothing is in the way, and every tap counts again.
 */
export function dropSecondTap(panel: HTMLElement) {
	const view = panel.ownerDocument.defaultView;
	if (!view) return;
	let release: PointerEvent | undefined;
	let dropping = false;

	const listen = (event: PointerEvent) => {
		const { type, timeStamp, clientX: x, clientY: y } = event;
		if (type === 'pointerdown') {
			dropping =
				// The panel says `closed` while it leaves.
				panel.isConnected &&
				panel.dataset.state === 'closed' &&
				!!release &&
				timeStamp - release.timeStamp < GAP_MS &&
				Math.hypot(x - release.clientX, y - release.clientY) < SLOP_PX;
		}
		if (type === 'pointerup') release = event;
		// A click from a key has no detail, and is never part of a tap.
		if (dropping && (type !== 'click' || event.detail)) {
			event.preventDefault();
			event.stopPropagation();
		}
	};
	// Only stopped, by a passive listener: the finger still scrolls the page.
	const mute = (event: Event) => {
		if (dropping) event.stopPropagation();
	};
	const listening = new AbortController();
	const { signal } = listening;
	// A prevented `pointerdown` brings no `mousedown` or `mouseup`. A `dblclick` follows its
	// `click`, thus `dropping` holds until the next press.
	for (const type of ['pointerdown', 'pointerup', 'click', 'dblclick']) {
		view.addEventListener(type, listen as EventListener, { capture: true, signal });
	}
	for (const type of ['touchstart', 'touchend']) {
		view.addEventListener(type, mute, { capture: true, passive: true, signal });
	}

	// A tap dropped just before the panel went may still have its click to come.
	return () => void setTimeout(() => listening.abort(), GAP_MS);
}
