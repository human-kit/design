import { getContext, setContext } from 'svelte';
import type { SettingsListVariant } from './settings-list-variants';

/** The look of the list, read by its sections and rows. */
type SettingsListContext = { readonly variant: SettingsListVariant };

const KEY = Symbol('settings-list');

export function setSettingsListContext(context: SettingsListContext) {
	setContext(KEY, context);
}

export function useSettingsListContext(): SettingsListContext {
	return getContext<SettingsListContext | undefined>(KEY) ?? { variant: 'outline' };
}
