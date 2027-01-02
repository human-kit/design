/**
 * A panel grows out of what opened it on a short spring while it fades in at once, and leaves
 * quicker. The opacity is done in 90ms, so its rows can be read and pressed while it still
 * settles.
 */
const panel =
	'transition-[opacity,scale] [transition-duration:90ms,160ms] [transition-timing-function:ease-out,var(--ease-open)] data-entering:starting:opacity-0 data-entering:starting:scale-93 data-exiting:opacity-0 data-exiting:scale-93 data-exiting:[transition-duration:80ms,100ms] data-exiting:[transition-timing-function:ease-out,ease-in]';

/** What a panel holds shows once its surface is there, through a wrapper with no box of its own.
 * A transition, and only while the panel comes in: an animation would take the place of the one a
 * part has in a lower layer, as the mask of a body that scrolls under its title. At no specificity:
 * a part with a transition of its own keeps it. */
const rise = [
	'data-entering:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:transition-opacity',
	'data-entering:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:duration-140',
	'data-entering:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:delay-50',
	'data-entering:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:ease-out',
	'data-entering:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:starting:opacity-0',
	'motion-reduce:[:where(&)>:where(*),:where(&>.contents)>:where(*)]:transition-none'
].join(' ');

/**
 * How what takes the screen comes and goes, one for a dialog, a confirmation, a picker's dialog,
 * the command palette and a preview card: it grows on the snappy spring while it shows almost at
 * once, its words just after, and leaves quicker.
 */
const dialog = [
	'transition-[opacity,scale]',
	'[transition-duration:60ms,var(--duration-spring-snappy)] [transition-timing-function:ease-out,var(--ease-spring-snappy)]',
	'data-entering:starting:scale-[0.86] data-entering:starting:opacity-0',
	'data-exiting:scale-[0.94] data-exiting:opacity-0',
	'data-exiting:[transition-duration:120ms] data-exiting:[transition-timing-function:ease-out]',
	'motion-reduce:scale-100!',
	rise
].join(' ');

/** Whether the page behind is dimmed, or frosted too. Said on one overlay, over the theme's flag. */
export type Backdrop = 'blur' | 'dim';

/** The times of the backdrop, for a part that fades it from script. */
export const backdropTime = { in: 200, out: 120 } as const;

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
	/**
	 * What is behind what takes the screen, dimmed or frosted (`overlay-backdrop` in the theme). It
	 * only fades: a blur keeps one radius from the first frame to the last.
	 */
	backdrop:
		'overlay-backdrop fixed inset-0 transition-opacity duration-200 ease-out data-entering:starting:opacity-0 data-exiting:opacity-0 data-exiting:duration-120',
	/** A panel's shade or a strip: it only fades. */
	fade: 'transition-opacity duration-100 ease-out data-entering:starting:opacity-0 data-exiting:opacity-0',
	/** A tooltip: it fades, and leaves a little faster than it came. */
	tooltip:
		'transition-opacity duration-100 ease-out data-entering:starting:opacity-0 data-exiting:opacity-0 data-exiting:duration-80',
	/** A panel beside its trigger: a popover or a list. */
	panel,
	/** A menu moves as every panel. */
	menu: panel,
	/** A dialog, a confirmation, the command palette, a preview card. */
	dialog
} as const;
