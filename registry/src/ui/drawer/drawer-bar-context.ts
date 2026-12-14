import { getContext } from 'svelte';

/**
 * What the panel knows of its bar. A panel with a bar has its way out in the bar, so it draws no
 * close button of its own in the corner, where the bar's action already stands. The panel sets a
 * state under this key; a bar inside it marks itself there.
 */
export type DrawerBarState = { present: boolean };

export const drawerBarKey = Symbol('drawer-bar');

/** Called by the bar: the panel around it hides its own close button. */
export function registerDrawerBar() {
	const state = getContext<DrawerBarState | undefined>(drawerBarKey);
	if (state) state.present = true;
}
