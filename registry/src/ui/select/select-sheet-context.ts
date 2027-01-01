import { getContext, onDestroy, setContext, type Snippet } from 'svelte';

/**
 * What `Select.Content` shares with the parts of its sheet. The parts are written among the
 * options, inside the list, but drawn by the content around it: the bar above the list, the
 * footer below. Each part hands its drawing up here and draws nothing where it is written.
 */
export type SelectSheetContext = {
	/** How the options show: in a popover under the field, in a sheet or in a dialog. */
	readonly mode: 'popover' | 'sheet' | 'dialog';
	/** The sheet's default title: the field's name. */
	readonly title: string;
	/** Hands the content the drawing of a part. Returns the function that takes it back. */
	register: (slot: 'bar' | 'footer', draw: Snippet) => () => void;
	/** Puts back the value the select had when the sheet opened. */
	restore: () => void;
};

const key = Symbol('select-sheet');

export function setSelectSheetContext(context: SelectSheetContext) {
	setContext(key, context);
}

export function getSelectSheetContext() {
	return getContext<SelectSheetContext | undefined>(key);
}

/**
 * Called by a part as it is created: the content draws it in its place from then on, and stops
 * when the part goes. It is handed up at once, not in an effect, so the sheet opens with the
 * part's bar and never shows the default one for a frame.
 */
export function registerSheetPart(slot: 'bar' | 'footer', draw: Snippet) {
	const context = getSelectSheetContext();
	if (!context) return;
	onDestroy(context.register(slot, draw));
}
