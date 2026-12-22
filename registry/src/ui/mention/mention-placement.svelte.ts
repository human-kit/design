import { untrack } from 'svelte';
import { useMentionContext } from '@human-kit/ui/mention';

/** The panel's distance to its line, and the margin the positioning keeps from the screen's edge. */
const GAP = 4;
const EDGE = 8;
/** The room a search's rows may need, while they are not in yet. */
const UNKNOWN_HEIGHT = 200;

type Side = 'top' | 'bottom';

/**
 * The side of the caret the suggestions stand on, kept for as long as they are open. Left to the
 * positioning alone, the panel changed sides as the rows changed under the typing: above with all
 * of them, below once two were left, and then squeezed to a row as they came back, as it reads
 * the room off the height it had itself just capped. Here the side changes only when the rows do
 * not fit on it and the other side has more room.
 */
export function useMentionPlacement<P extends string>(
	getElement: () => HTMLElement | null,
	getPlacement: () => P,
	getFlip: () => boolean
) {
	const ctx = useMentionContext('Mention.Popup');
	const controller = ctx.controller;
	const open = $derived(controller.open);

	let side = $state<Side | null>(null);
	let offset = $state(GAP);

	function room() {
		const caret = controller.anchorRect();
		if (!caret) return null;
		const top = window.visualViewport?.offsetTop ?? 0;
		const height = window.visualViewport?.height ?? window.innerHeight;
		return {
			caret,
			top: caret.top - top - offset - EDGE,
			bottom: top + height - caret.bottom - offset - EDGE
		};
	}

	// A new opening starts over.
	$effect.pre(() => {
		if (!open) return;
		untrack(() => {
			side = null;
			offset = GAP;
			const field = ctx.textField?.element;
			const space = room();
			if (!space) return;
			// One line sits in the middle of its box: the panel clears the box, not only the text.
			if (field instanceof HTMLInputElement && field.parentElement) {
				const inset = (field.parentElement.offsetHeight - space.caret.height) / 2;
				offset = GAP + Math.max(0, Math.round(inset));
			}
			if (controller.status === 'loading' && getFlip()) {
				const cramped = space.bottom < UNKNOWN_HEIGHT && space.top > space.bottom;
				if (cramped && getPlacement().startsWith('bottom')) side = 'top';
			}
		});
	});

	function cap(panel: HTMLElement) {
		const value = getComputedStyle(panel).getPropertyValue('--panel-max-height').trim();
		const unit = value.endsWith('rem')
			? parseFloat(getComputedStyle(document.documentElement).fontSize)
			: 1;
		return parseFloat(value) * unit || Infinity;
	}

	function settle(panel: HTMLElement) {
		const preferred = getPlacement();
		if (!/^(top|bottom)/.test(preferred)) return;
		const space = room();
		if (!space) return;
		const list = panel.querySelector<HTMLElement>('[role="listbox"]');
		// The height the panel would take with all its rows in sight.
		const natural = panel.offsetHeight + (list ? list.scrollHeight - list.clientHeight : 0);
		const wanted = Math.min(natural, cap(panel));
		const current: Side = side ?? (preferred.startsWith('top') ? 'top' : 'bottom');
		const other: Side = current === 'top' ? 'bottom' : 'top';
		if (wanted <= space[current]) side = current;
		else if (space[other] > space[current]) side = other;
	}

	$effect(() => {
		const panel = getElement();
		if (!panel || !open || !getFlip()) return;
		void controller.items;
		void controller.status;
		// Once the rows are drawn.
		let frame = requestAnimationFrame(() => settle(panel));
		const resize = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => settle(panel));
		};
		window.visualViewport?.addEventListener('resize', resize);
		return () => {
			cancelAnimationFrame(frame);
			window.visualViewport?.removeEventListener('resize', resize);
		};
	});

	return {
		get placement(): P {
			const preferred = getPlacement();
			return side ? (preferred.replace(/^(top|bottom)/, side) as P) : preferred;
		},
		get offset() {
			return offset;
		}
	};
}
