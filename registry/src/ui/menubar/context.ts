import { getContext, setContext } from 'svelte';

/** The bar's element, which the panel of a menu stands off from. */
type MenubarKit = { element: HTMLElement | null };

const KEY = Symbol('human-kit.menubar');

export const setMenubarKit = (kit: MenubarKit) => setContext(KEY, kit);
export const getMenubarKit = () => getContext<MenubarKit | undefined>(KEY);
