/**
 * How an overlay shows: in its desktop form (a popover against its trigger, a dialog in the
 * middle of the screen) or as a sheet from the bottom of a phone's screen. One source for the
 * family: Menu, Select, Popover and Dialog decide here, so they all switch at the same screen.
 *
 * `auto`, every part's default, takes the sheet on a phone and the desktop form elsewhere. A
 * phone is a coarse primary pointer on a small screen:
 *
 * - narrow, 40rem (640px) or less: a phone held upright. The largest phones are 440px wide, the
 *   smallest tablets 744px, and 640px is also the `sm` width from which a drawer at the bottom
 *   stops spanning the screen;
 * - or short, 30rem (480px) or less: the same phone on its side, whose height is the width it
 *   had upright. A tablet on its side is 744px tall or more.
 *
 * A coarse pointer alone is not enough: a tablet has the room of a laptop, and a popover keeps
 * the field and its options in one glance there. A small window alone is not enough either: a
 * narrow desktop window has a mouse, which reaches a popover anywhere.
 *
 * The form is chosen as the overlay opens, where the device is known, never while the server
 * renders (every overlay is closed there, so the page hydrates the same). It is kept until the
 * overlay has closed: a phone turned on its side while a sheet is open keeps the sheet, and the
 * focus and the finger stay where they were.
 */

import { viewportFit } from '@registry/lib/visual-viewport';

/**
 * The frame of every sheet of the kit, one source: the drawer at the bottom draws it, and so do
 * the select's sheet, the popover's and the dialog's (through the drawer) and the menu's action
 * sheet (on its own panel, below). A fix here reaches every sheet.
 */
export const sheetFrame = {
	/**
	 * A card 12px off the edges it hangs on, at least the safe area on a phone (the rounded
	 * corners, the notch, the home bar). With a phone's keyboard up the bottom margin rides on
	 * it, so the sheet comes up above the keyboard, never taller than what is left.
	 */
	edges: [
		'mr-[max(0.75rem,env(safe-area-inset-right))] ml-[max(0.75rem,env(safe-area-inset-left))]',
		viewportFit.edges
	].join(' '),
	/** The card itself: the panel's corner, the overlay's surface and the deepest shadow. */
	surface:
		'flex flex-col overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay text-body text-ink shadow-xl outline-hidden',
	/** From the `sm` width up a sheet stands centred, at most as wide as its size says. */
	centred: 'sm:mx-auto sm:w-[calc(100%-1.5rem)]',
	/** The curtain behind it: the shade of a shadow, lighter than a dialog's. */
	curtain: 'bg-(--fall)',
	/**
	 * A floating panel (a menu) pinned to the bottom as a sheet. Its positioning writes the place
	 * and the size caps inline; these beat them (`!important`). It keeps the margins, the safe
	 * areas and the keyboard fit of `edges`, and from `sm` up stands centred at most 28rem wide.
	 */
	floating: [
		'top-auto! right-0! bottom-0! left-0! w-auto! max-w-none! sm:max-w-md!',
		'mr-[max(0.75rem,env(safe-area-inset-right))] ml-[max(0.75rem,env(safe-area-inset-left))] sm:mx-auto',
		viewportFit.floatingEdges
	].join(' '),
	/**
	 * The drawer's travel, for a panel that comes and goes by keyframes (`data-entering`,
	 * `data-exiting`) rather than by the drawer's transitions: the whole way up from below the
	 * edge on the drawer's curve, in 360ms, and back down in 260ms. Reduced motion keeps a fade.
	 */
	motion: [
		'ease-(--ease-drawer)',
		'data-entering:animate-in data-entering:animation-duration-[360ms] data-entering:[--tw-enter-translate-y:calc(100%+0.75rem)]',
		'data-exiting:animate-out data-exiting:animation-duration-[260ms] data-exiting:[--tw-exit-translate-y:calc(100%+0.75rem)]',
		'motion-reduce:data-entering:fade-in-0 motion-reduce:data-entering:[--tw-enter-translate-y:0px]',
		'motion-reduce:data-exiting:fade-out-0 motion-reduce:data-exiting:[--tw-exit-translate-y:0px]'
	].join(' '),
	/** The curtain's fade, in step with `motion`. */
	curtainMotion: [
		'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[360ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[260ms]'
	].join(' ')
} as const;

/** The forms an overlay takes. The desktop form is named by each part: `popover`, `dialog`. */
export type Presentation<Desktop extends string = 'popover'> = 'auto' | 'sheet' | Desktop;

/** The media query of a phone. Written once, read by `isPhone()` and by the docs. */
export const phoneQuery =
	'(pointer: coarse) and (max-width: 40rem), (pointer: coarse) and (max-height: 30rem)';

/** Whether the page is on a phone, by `phoneQuery`. False on the server. */
export function isPhone() {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
	return window.matchMedia(phoneQuery).matches;
}

/**
 * The form of an overlay, decided as it opens and kept while it closes, so a sheet slides away
 * as a sheet instead of turning into a popover on its way out. Read it in a `$derived` with the
 * open state, which is what makes it decide again on the next open:
 *
 * ```ts
 * const form = presentationLatch('popover');
 * const shown = $derived(form(ctx.isOpen, presentation));
 * ```
 */
export function presentationLatch<Desktop extends string>(desktop: Desktop) {
	let shown: Desktop | 'sheet' = desktop;
	return (open: boolean, presentation: Presentation<Desktop>): Desktop | 'sheet' => {
		if (open) {
			shown = presentation === 'auto' ? (isPhone() ? 'sheet' : desktop) : presentation;
		}
		return shown;
	};
}
