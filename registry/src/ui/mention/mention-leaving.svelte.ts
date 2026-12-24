import { untrack } from 'svelte';
import { useMentionContext } from '@human-kit/ui/mention';

/** What marks a part of the panel for its behaviour, left off the picture of it. */
const HOOKS = ['id', 'role', 'data-mention-list', 'data-mention-loading', 'data-mention-empty'];

/**
 * Keeps the panel's content while it fades out. The suggestions are cleared the moment it closes,
 * thus on a pick or on Escape an empty sliver of a panel was left to fade: a picture of what it
 * showed stands in for those 100ms, out of reach of the pointer and of a screen reader.
 */
export function useLeavingContent(getElement: () => HTMLElement | null) {
	const controller = useMentionContext('Mention.Popup').controller;
	const open = $derived(controller.open);
	let copies: HTMLElement[] = [];

	function drop() {
		for (const copy of copies) copy.remove();
		copies = [];
	}

	// Before the DOM is brought up to date: the rows are still there to copy.
	$effect.pre(() => {
		if (open) {
			drop();
			return;
		}
		untrack(() => {
			const panel = getElement();
			if (!panel || copies.length) return;
			if (getComputedStyle(panel).visibility === 'hidden') return;
			const shown = [...panel.children].filter(
				(child): child is HTMLElement =>
					child instanceof HTMLElement && getComputedStyle(child).display !== 'none'
			);
			copies = shown.map((child) => {
				const copy = child.cloneNode(true) as HTMLElement;
				for (const node of [copy, ...copy.querySelectorAll('*')]) {
					for (const hook of HOOKS) node.removeAttribute(hook);
				}
				copy.setAttribute('data-mention-ghost', '');
				copy.setAttribute('aria-hidden', 'true');
				copy.inert = true;
				return copy;
			});
			const scrolls = shown.map((child) => child.scrollTop);
			panel.append(...copies);
			copies.forEach((copy, index) => (copy.scrollTop = scrolls[index]));
		});
	});
}
