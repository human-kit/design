import { getContext, setContext } from 'svelte';
import type { Pages } from './menu-pages';

/**
 * How a menu shows, shared by its panel with the submenus inside it: a submenu takes the form of
 * the menu it opens from, so a menu shown as a sheet drills into its submenus in the same sheet.
 */
export type MenuForm = { readonly form: 'popover' | 'sheet'; readonly pages?: Pages };

const key = Symbol('menu-form');

export function setMenuForm(form: MenuForm) {
	setContext(key, form);
}

export function getMenuForm() {
	return getContext<MenuForm | undefined>(key);
}
