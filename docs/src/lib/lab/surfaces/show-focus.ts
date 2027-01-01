import type { Attachment } from 'svelte/attachments';

/**
 * Draws the parts inside as the keyboard's focus leaves them. Only one part of a page can hold the
 * focus and the sheet shows it on every look: each part takes the mark its own ring follows, and a
 * link, which follows `:focus-visible`, takes the ring itself.
 */
export const showFocus: Attachment = (node) => {
	for (const part of node.querySelectorAll('button, [role=checkbox], [role=switch]'))
		part.setAttribute('data-focus-visible', 'true');
	for (const link of node.querySelectorAll('a')) link.classList.add('shadow-focus');
};
