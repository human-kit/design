import { getContext, setContext } from 'svelte';

/**
 * How the dialog shows, for its parts: a header in a sheet takes the drawer's room under the grab
 * bar, not the room of a centred panel.
 */
export type DialogForm = { readonly form: 'dialog' | 'sheet' };

const key = Symbol('dialog-form');

export function setDialogForm(form: DialogForm) {
	setContext(key, form);
}

export function getDialogForm() {
	return getContext<DialogForm | undefined>(key);
}
