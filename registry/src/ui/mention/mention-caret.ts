import { tick } from 'svelte';

/**
 * Scrolls a field to its caret. The browser follows the caret as one types, not after a pick is
 * inserted by script: a name picked at the end of a long line, or one that wraps onto a new one,
 * was left out of sight until the next key.
 */
export async function revealCaret(
	field: HTMLInputElement | HTMLTextAreaElement,
	caretRect: () => DOMRect | null
) {
	// After the text is drawn and the textarea has grown to it, and still before the frame: the
	// layer of the tokens follows the scroll event, which a scroll made inside a frame callback
	// would only fire on the next one, a frame with the chips off their words.
	await tick();
	const caret = caretRect();
	if (!caret) return;
	const box = field.getBoundingClientRect();
	const style = getComputedStyle(field);
	const px = (value: string) => parseFloat(value) || 0;
	if (field instanceof HTMLInputElement) {
		const x = caret.left - box.left - px(style.borderLeftWidth);
		const start = px(style.paddingLeft);
		// Not `clientWidth`: on an input some browsers leave the padding out of it.
		const end =
			field.offsetWidth -
			px(style.borderLeftWidth) -
			px(style.borderRightWidth) -
			px(style.paddingRight);
		if (x > end) field.scrollLeft += Math.ceil(x - end);
		else if (x < start) field.scrollLeft -= Math.ceil(start - x);
		return;
	}
	const top = caret.top - box.top - px(style.borderTopWidth);
	const start = px(style.paddingTop);
	const end = field.clientHeight - px(style.paddingBottom);
	if (top + caret.height > end) field.scrollTop += Math.ceil(top + caret.height - end);
	else if (top < start) field.scrollTop -= Math.ceil(start - top);
}
