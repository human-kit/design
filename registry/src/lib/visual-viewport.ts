/**
 * The part of the screen a phone's keyboard leaves, for an overlay that holds a text field.
 *
 * A browser shows the on-screen keyboard one of two ways. Chrome on Android with
 * `interactive-widget=resizes-content` in the viewport tag shrinks the page itself: `100dvh` and a
 * fixed box shrink with it, so the CSS alone fits, before any script runs. iOS Safari, and Chrome
 * without that tag, keep the page's height and shrink only the visual viewport: the keyboard
 * covers the bottom of every fixed box, and no CSS unit knows it.
 *
 * For those, `trackVisualViewport()` writes the visible part on `<html>` while an overlay is
 * open, from `window.visualViewport`:
 *
 * - `--visual-viewport-height`: the height left above the keyboard;
 * - `--visual-viewport-top`: how far the browser has panned the page down to show the field;
 * - `--keyboard-inset`: what the keyboard covers below that.
 *
 * Only while something is covered: with the keyboard down, or zoomed in by a pinch (a small view
 * by choice), the variables are taken off and every overlay falls back to `100dvh`, as before.
 * The overlays read them through `viewportFit` below, and a floating panel through
 * `floatingPanel` (`lib/floating`).
 */

const VARIABLES = ['--visual-viewport-height', '--visual-viewport-top', '--keyboard-inset'];

let users = 0;
let stop: (() => void) | null = null;
let height = 0;

/**
 * A keyboard that comes up shortens the panel, which can leave the field being typed in below
 * what is left of it: brought back once the panel has its new height.
 */
function reveal() {
	requestAnimationFrame(() => {
		const field = document.activeElement;
		if (field?.matches('input, textarea, [contenteditable]') && field.closest('[role$="dialog"]')) {
			field.scrollIntoView({ block: 'nearest' });
		}
	});
}

function measure() {
	const viewport = window.visualViewport;
	const style = document.documentElement.style;
	if (!viewport) return;
	const layout = document.documentElement.clientHeight;
	const covered = layout - (viewport.height + viewport.offsetTop);
	const zoomed = Math.abs(viewport.scale - 1) > 0.01;
	// Read before the return below: a keyboard that resizes the page covers nothing.
	if (!zoomed && viewport.height < height) reveal();
	height = viewport.height;
	// A few pixels are a rounding of the browser's, not a keyboard.
	if (zoomed || (covered <= 4 && viewport.offsetTop <= 4)) {
		for (const name of VARIABLES) style.removeProperty(name);
		return;
	}
	style.setProperty('--visual-viewport-height', `${viewport.height}px`);
	style.setProperty('--visual-viewport-top', `${viewport.offsetTop}px`);
	style.setProperty('--keyboard-inset', `${Math.max(0, covered)}px`);
}

/**
 * Keeps the variables up to date until the returned function is called. Each open overlay calls
 * it: the first starts listening, the last one closed stops and takes the variables off.
 */
export function trackVisualViewport(): () => void {
	if (typeof window === 'undefined' || !window.visualViewport) return () => {};
	users += 1;
	if (users === 1) {
		const viewport = window.visualViewport;
		viewport.addEventListener('resize', measure);
		viewport.addEventListener('scroll', measure);
		height = viewport.height;
		measure();
		stop = () => {
			viewport.removeEventListener('resize', measure);
			viewport.removeEventListener('scroll', measure);
			for (const name of VARIABLES) document.documentElement.style.removeProperty(name);
		};
	}
	let done = false;
	return () => {
		if (done) return;
		done = true;
		users -= 1;
		if (users === 0) {
			stop?.();
			stop = null;
		}
	};
}

/**
 * The classes of the overlays, one source for the family. Each falls back to the screen's height
 * (`100dvh`) when the variables are not set: on the server, before the overlay opens, with the
 * keyboard down, and where the viewport tag already shrinks the page.
 */
export const viewportFit = {
	/**
	 * A panel centred in a fixed box that spans the page, as a dialog's: centred in the part above
	 * the keyboard, and never taller than it less 1rem a side.
	 */
	centred:
		'mt-[var(--visual-viewport-top,0px)] mb-[var(--keyboard-inset,0px)] max-h-[calc(var(--visual-viewport-height,100dvh)-2rem)]',
	/**
	 * A panel high on the screen, as the command palette: 12% of the visible height down, and at
	 * most 70% of it tall, so its bottom stays above the keyboard and its list scrolls.
	 */
	high: 'mt-[calc(var(--visual-viewport-top,0px)+var(--visual-viewport-height,100dvh)*0.12)] max-h-[min(28rem,calc(var(--visual-viewport-height,100dvh)*0.7))]',
	/**
	 * A panel that hangs 12px off the screen's edges, as a drawer: the margins clear the safe
	 * areas, and with the keyboard up the bottom one rides on top of it, so a sheet comes up above
	 * the keyboard, and a side panel ends there. The height is what is visible less the margins.
	 */
	edges: [
		'mt-[calc(var(--visual-viewport-top,0px)+max(0.75rem,env(safe-area-inset-top)))]',
		'mb-[max(max(0.75rem,env(safe-area-inset-bottom)),calc(var(--keyboard-inset,0px)+0.75rem))]',
		'max-h-[calc(var(--visual-viewport-height,100dvh)-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))]'
	].join(' ')
} as const;
