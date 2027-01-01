/**
 * A panel grows out of what opened it on a short spring while it fades in at once, and leaves
 * quicker. The opacity is done in 90ms, so its rows can be read and pressed while it still
 * settles.
 */
const panel =
	'transition-[opacity,scale] [transition-duration:90ms,240ms] [transition-timing-function:ease-out,var(--ease-open)] data-entering:starting:opacity-0 data-entering:starting:scale-93 data-exiting:opacity-0 data-exiting:scale-93 data-exiting:[transition-duration:100ms,120ms] data-exiting:[transition-timing-function:ease-out,ease-in]';

/**
 * How a floating surface comes and goes: a menu, a popover, a dialog, a tooltip.
 *
 * Transitions, not keyframes. A keyframe starts over from its first frame, so a panel closed while
 * it was still coming in jumped to full opacity before it faded, and one opened again while going
 * out started from nothing. A transition leaves from wherever the panel is, both ways.
 *
 * - The way in is the element's `@starting-style`, taken only while the primitive marks it
 *   `data-entering`: a panel that is open from the first paint does not fade in.
 * - The way out is the same look under `data-exiting`; the primitive unmounts at `transitionend`.
 * - Only opacity and scale move. The positioning corrects a panel's place as it opens, and a
 *   transition on anything else made it slide there.
 *
 * With reduced motion the theme takes the duration off both marks, so nothing here moves.
 * Each value is written out whole: Tailwind finds a class only as it reads in the source.
 */
export const overlayMotion = {
	/** A backdrop: it only fades. */
	fade: 'transition-opacity duration-100 ease-out data-entering:starting:opacity-0 data-exiting:opacity-0',
	/** A tooltip: it fades, and leaves a little faster than it came. */
	tooltip:
		'transition-opacity duration-100 ease-out data-entering:starting:opacity-0 data-exiting:opacity-0 data-exiting:duration-80',
	/** A panel beside its trigger: a popover or a list. */
	panel,
	/** A menu moves as every panel. */
	menu: panel,
	/** A dialog, in the middle of the screen: it grows from 95%. */
	dialog:
		'transition-[opacity,scale] duration-100 ease-out data-entering:starting:opacity-0 data-entering:starting:scale-95 data-exiting:opacity-0 data-exiting:scale-95'
} as const;
