import type { Attachment } from 'svelte/attachments';

/**
 * A double click counts only when both of its presses land on the same item. The browser's
 * `dblclick` does not ask: under a mouse it wants the two clicks a few pixels apart, but a phone
 * turns any two taps within its double-tap slop (about a finger's width, often more than a row)
 * into one, so a tap on a row and a quick tap on the next fire a `dblclick` on the second. Where
 * a double click acts (it sends a transfer list's row across, it fits a table's column) that is
 * an action nobody asked for.
 *
 * The attachment goes on a container. It stops, before any handler of the parts inside hears
 * it, a `dblclick` on an item (`selector`, or the container itself) unless the click before it
 * fell on that same item, close in time and in place.
 */

/** As long as the slowest double click a system allows, Windows' default. */
const WINDOW_MS = 500;
/** How far apart two presses may land: a finger's two taps on one spot, not on the next row. */
const SLOP_PX = 16;

type Press = { target: EventTarget | null; x: number; y: number; time: number };

// The last two clicks anywhere in the page, read when a `dblclick` comes. Kept by one listener
// for the page, on the capture phase, so a part that stops a click does not hide it.
let presses: [Press | null, Press | null] = [null, null];
let listening = false;

function record(event: MouseEvent) {
	presses = [
		presses[1],
		{ target: event.target, x: event.clientX, y: event.clientY, time: event.timeStamp }
	];
}

function listen() {
	if (listening) return;
	listening = true;
	window.addEventListener('click', record, true);
}

/** Whether the click before `event` landed on `item`, close enough in time and place. */
export function isSameItemDouble(item: Element, event: MouseEvent, selector?: string) {
	const [first, second] = presses;
	if (!first || !second) return false;
	const owner = (press: Press) => {
		if (!(press.target instanceof Element)) return null;
		return selector ? press.target.closest(selector) : item.contains(press.target) ? item : null;
	};
	if (owner(first) !== item || owner(second) !== item) return false;
	if (event.timeStamp - first.time > WINDOW_MS) return false;
	return Math.hypot(second.x - first.x, second.y - first.y) <= SLOP_PX;
}

/**
 * Stops a `dblclick` whose two presses fell on different items inside the node, or on one item
 * too far apart. With no `selector`, the node is the item.
 */
export function sameItemDoubleClick(selector?: string): Attachment<HTMLElement> {
	return (node) => {
		listen();
		const guard = (event: MouseEvent) => {
			if (!(event.target instanceof Element)) return;
			const item = selector ? event.target.closest(selector) : node;
			if (!item || !node.contains(item)) return;
			if (isSameItemDouble(item, event, selector)) return;
			event.stopImmediatePropagation();
		};
		node.addEventListener('dblclick', guard, true);
		return () => node.removeEventListener('dblclick', guard, true);
	};
}
