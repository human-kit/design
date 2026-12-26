/** How long after a release a second tap still counts as part of the same gesture. */
const GAP_MS = 350;
/** How far from the first tap the second may land: about a fingertip. */
const SLOP_PX = 40;

/**
 * An attachment for a drawer's panel. The curtain lets presses through while the panel leaves, so
 * that a tap meant for the page is not lost in the fade. The second tap of a double tap is not one:
 * it lands where the first did, moments later, on something the user could not have aimed at. It
 * is dropped whole, up to its click. Once the panel is gone nothing is in the way, and every tap
 * counts again.
 */
export function dropSecondTap(panel: HTMLElement) {
	const view = panel.ownerDocument.defaultView;
	if (!view) return;
	let release: { x: number; y: number; at: number } | null = null;
	let dropping = false;

	const drop = (event: Event) => {
		event.preventDefault();
		event.stopPropagation();
	};
	const listeners: Record<string, (event: PointerEvent) => void> = {
		pointerdown(event) {
			// The panel says `closed` while it leaves.
			const leaving = panel.isConnected && panel.dataset.state === 'closed';
			dropping =
				leaving &&
				!!release &&
				event.timeStamp - release.at < GAP_MS &&
				Math.hypot(event.clientX - release.x, event.clientY - release.y) < SLOP_PX;
			if (dropping) drop(event);
		},
		pointerup(event) {
			release = { x: event.clientX, y: event.clientY, at: event.timeStamp };
			if (dropping) drop(event);
		},
		pointercancel() {
			dropping = false;
		},
		mousedown(event) {
			if (dropping) drop(event);
		},
		mouseup(event) {
			if (dropping) drop(event);
		},
		click(event) {
			// A click from a key has no detail, and is never part of a tap.
			if (dropping && event.detail) drop(event);
			dropping = false;
		}
	};
	for (const [type, listener] of Object.entries(listeners)) {
		view.addEventListener(type, listener as EventListener, true);
	}

	return () => {
		// A tap dropped just before the panel went may still have its click to come.
		setTimeout(() => {
			for (const [type, listener] of Object.entries(listeners)) {
				view.removeEventListener(type, listener as EventListener, true);
			}
		}, GAP_MS);
	};
}
