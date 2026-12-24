import { useMentionContext } from '@human-kit/ui/mention';

/**
 * The token that the field's selection covers whole, read from the native selection: the first
 * Backspace next to a token selects it (the primitive's `atomicDelete`), and the token is drawn
 * as picked until the next key deletes it or the caret moves away.
 */
export function useSelectedToken(getElement: () => HTMLInputElement | HTMLTextAreaElement | null) {
	const ctx = useMentionContext('Mention field');
	let start = $state<number | null>(null);

	function read() {
		const element = getElement();
		const field = ctx.textField;
		if (!element || !field || document.activeElement !== element) {
			start = null;
			return;
		}
		const { selectionStart: from, selectionEnd: to } = element;
		const range =
			from !== null && from !== to
				? field.ranges.find((candidate) => candidate.start === from && candidate.end === to)
				: undefined;
		start = range?.start ?? null;
	}

	$effect(() => {
		const element = getElement();
		if (!element) return;
		document.addEventListener('selectionchange', read);
		element.addEventListener('select', read);
		element.addEventListener('blur', read);
		return () => {
			document.removeEventListener('selectionchange', read);
			element.removeEventListener('select', read);
			element.removeEventListener('blur', read);
		};
	});

	return {
		get start() {
			return start;
		}
	};
}
