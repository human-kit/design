import { getContext, setContext } from 'svelte';

/** What the panels of the bar share: its element, and where the last panel was. */
type MenubarKit = {
	element: HTMLElement | null;
	/** The box of the panel on screen, for the next menu to travel from. */
	last?: { left: number; top: number; width: number; height: number };
	/** That panel, whose rows the next one shows leaving. */
	panel?: HTMLElement;
};

const KEY = Symbol('human-kit.menubar');

export const setMenubarKit = (kit: MenubarKit) => setContext(KEY, kit);
export const getMenubarKit = () => getContext<MenubarKit | undefined>(KEY);
