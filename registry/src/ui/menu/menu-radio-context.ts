import { getContext, setContext } from 'svelte';

/** What a `Menu.RadioItem` reads from the `Menu.RadioGroup` around it. */
export type MenuRadioGroupContext = {
	readonly value: string | undefined;
	readonly closeOnSelect: boolean | undefined;
	readonly disabled: boolean;
	select: (value: string) => void;
};

const KEY = Symbol('menu-radio-group');

export function setMenuRadioGroup(context: MenuRadioGroupContext) {
	setContext(KEY, context);
}

export function getMenuRadioGroup(): MenuRadioGroupContext {
	const context = getContext<MenuRadioGroupContext | undefined>(KEY);
	if (!context) throw new Error('Menu.RadioItem must be used inside a Menu.RadioGroup.');
	return context;
}
