import { getContext, setContext } from 'svelte';

const PANEL = Symbol('navigation-menu-panel');

/** A link draws itself as a row when it is in a panel, and as a name of the bar when not. */
export const setInPanel = () => setContext(PANEL, true);
export const isInPanel = () => getContext<boolean | undefined>(PANEL) === true;
