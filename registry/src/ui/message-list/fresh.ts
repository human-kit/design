import { getContext, setContext } from 'svelte';
import type { MessageKey } from '@human-kit/ui/message-list';

/**
 * Workaround: the primitive does not tell a message that just arrived from one that comes back
 * into the page with a scroll, so an enter animation would play again on each return. Delete this
 * file when the item says it itself.
 */
export function createFreshTracker() {
	let known: Set<MessageKey> | undefined;
	const pending = new Map<MessageKey, number>();

	return {
		/** Notes the keys that were added after the last known one. */
		update(keys: MessageKey[]) {
			const before = known;
			known = new Set(keys);
			if (!before) return;
			let from = keys.length;
			while (from > 0 && !before.has(keys[from - 1])) from--;
			// A whole conversation that arrives at once is history, not news.
			if (from === 0 && (before.size > 0 || keys.length > 2)) return;
			for (const key of keys.slice(from)) pending.set(key, Date.now());
		},
		/** Whether the message is new, asked once: the next time it renders it is not. */
		take(key: MessageKey) {
			const since = pending.get(key);
			pending.delete(key);
			return since !== undefined && Date.now() - since < 1000;
		}
	};
}

const FRESH = Symbol('human-kit.message-fresh');

export const setFresh = (fresh: boolean) => setContext(FRESH, fresh);
export const getFresh = () => getContext<boolean | undefined>(FRESH) ?? false;
