import { push, settlePush } from '@registry/lib/material';

const CONTENT = 'data-navigation-menu-content';

/**
 * From one name to the next, the old panel's words and the new one's travel together toward the
 * new name, inside the box as it moves and takes its size.
 */
export function pushPanels(root: HTMLElement) {
	const changed = new MutationObserver((records) => {
		let incoming: HTMLElement | undefined;
		let outgoing: HTMLElement | undefined;
		for (const { target, oldValue } of records) {
			if (!(target instanceof HTMLElement) || !target.hasAttribute(CONTENT)) continue;
			const now = target.dataset.state;
			if (now === oldValue) continue;
			if (now === 'open') incoming = target;
			else outgoing = target;
		}
		if (!incoming) return;
		// A first panel comes with its box alone.
		if (!outgoing) return settlePush(incoming);
		const direction = incoming.dataset.activationDirection;
		const axis = direction === 'up' || direction === 'down' ? 'y' : 'x';
		const size = axis === 'x' ? 'offsetWidth' : 'offsetHeight';
		// One left over from an earlier change of mind goes at once, clear of these two.
		for (const other of root.querySelectorAll<HTMLElement>(`[${CONTENT}][data-exiting]`)) {
			if (other !== incoming && other !== outgoing) other.style.opacity = '0';
		}
		incoming.style.removeProperty('opacity');
		outgoing.style.removeProperty('opacity');
		push({
			incoming: [incoming],
			outgoing: [outgoing],
			forward: direction === 'right' || direction === 'down',
			sizeIn: incoming[size],
			sizeOut: outgoing[size],
			axis
		});
	});
	changed.observe(root, {
		subtree: true,
		attributeFilter: ['data-state'],
		attributeOldValue: true
	});
	return () => changed.disconnect();
}
