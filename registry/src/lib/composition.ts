/**
 * Whether an input method owns the key, as it composes a word: a handler does not act on such a
 * key. `keyCode` 229 counts too: Safari ends the composition before the `keydown` of the key that
 * ends it, and `isComposing` is then false.
 */
export function isComposing(event: KeyboardEvent): boolean {
	return event.isComposing || event.keyCode === 229;
}
