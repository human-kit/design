/**
 * Makes a scroller run under what stands at its ends, as a title or a foot: it is pulled out to
 * the frame's edges, its content keeps clear of them at rest and passes under them while it
 * scrolls. What is drawn there is theme.css's (`--scroll-edge-clear-top` and `-bottom`).
 *
 * The float stays in the flow, beside the scroller, so before any script the two stand one after
 * the other and at rest nothing moves when this runs. The body of a drawer and of a dialog are
 * pulled out by `scrollUnder`; Scroll Area, which owns its `header` and `footer`, does it in its
 * own markup and takes `handOn` from here.
 */

import { renderedChildren } from '@registry/lib/rendered-children';

export type Under = {
	/**
	 * How much of each end of the scroller is under something, in px: 0 for an end that only fades,
	 * and `null` for one with no effect at all.
	 */
	top: number | null;
	bottom: number | null;
	/** Whether the content goes on past each end. */
	above: boolean;
	below: boolean;
};

type Room = Pick<Under, 'top' | 'bottom'>;

type Parts = {
	/** The box whose ends the scroller is pulled out to. */
	frame: HTMLElement;
	header: HTMLElement | null;
	footer: HTMLElement | null;
	/** An end with nothing over it fades too, as both do in a menu's sheet. */
	soft?: boolean;
};

type Options = {
	/** Read again on each change: a header can come and go. */
	parts: () => Parts | null;
	/** A finger that drags a float up or down scrolls. Not in a sheet, which that drag closes. */
	drag?: () => boolean;
	report: (under: Under) => void;
};

// A grab bar can stand over a header, and nothing taller.
const OUTSIDE = 24;

const NONE: Under = { top: null, bottom: null, above: false, below: false };

/** Where `node` stands in `frame`, by its layout: a panel that slides or scales in moves nothing. */
function boxIn(node: HTMLElement, frame: HTMLElement) {
	let top = 0;
	let left = 0;
	for (let box: HTMLElement | null = node; box !== frame; box = box.offsetParent as HTMLElement) {
		if (!box) return null;
		top += box.offsetTop;
		left += box.offsetLeft;
	}
	return { top, left, bottom: top + node.offsetHeight, right: left + node.offsetWidth };
}

/**
 * The room each float takes from its end of the frame: `null` unless it meets the scroller there.
 * `by` is how far the scroller has been pulled already, and is taken back from where it stands.
 */
function measure(scroller: HTMLElement, { frame, header, footer, soft }: Parts, by: Room): Room {
	const body = boxIn(scroller, frame);
	// In a positioned wrapper of the user's the beside edges would stand in it, not in the panel.
	if (!body || scroller.offsetParent !== frame) return { top: null, bottom: null };
	const start = body.top + (by.top ?? 0);
	const end = body.bottom - (by.bottom ?? 0);
	const across = (box: { left: number; right: number }) =>
		box.left <= body.left + 1 && box.right >= body.right - 1;
	const head = header && boxIn(header, frame);
	const foot = footer && boxIn(footer, frame);
	const room: Room = {
		top:
			head && across(head) && head.top <= OUTSIDE && Math.abs(head.bottom - start) <= 1
				? start
				: null,
		bottom:
			foot &&
			across(foot) &&
			frame.clientHeight - foot.bottom <= OUTSIDE &&
			Math.abs(foot.top - end) <= 1
				? frame.clientHeight - end
				: null
	};
	// With a float at one end and the panel's own edge at the other, that one fades too: a row cut
	// flat there would look like another material.
	const { top, bottom } = room;
	if ((soft || top !== null) && !footer && frame.clientHeight - end <= 1) room.bottom = 0;
	if ((soft || bottom !== null) && !header && start <= 1) room.top = 0;
	return room;
}

const ENDS = ['top', 'bottom'] as const;

export function scrollUnder(scroller: HTMLElement, { parts, drag, report }: Options) {
	let floats: { node: HTMLElement; release: () => void }[] = [];
	let framed: HTMLElement | undefined;
	// Wrappers between the frame and its parts, as a form around the three.
	let boxes: HTMLElement[] = [];
	// Nothing to say until something runs under: a panel that fits mounts no edge.
	let told = Object.values(NONE).join();
	let under = NONE;
	// How far the scroller is pulled now, and what for: nothing is written while it stays.
	let room: Room = { top: null, bottom: null };
	let applied = '';
	// What the scroller's `style` held before this wrote over it.
	const written = new Map<string, string>();

	const write = (name: string, value: string) => {
		if (!written.has(name)) written.set(name, scroller.style.getPropertyValue(name));
		scroller.style.setProperty(name, value);
	};

	const reset = () => {
		for (const [name, value] of written) scroller.style.setProperty(name, value);
		written.clear();
		for (const { node, release } of floats) {
			release();
			delete node.dataset.floats;
			delete node.dataset.pass;
		}
		floats = [];
		if (framed) delete framed.dataset.scrollFrame;
		framed = undefined;
		for (const node of boxes) delete node.dataset.scrollBox;
		boxes = [];
		room = { top: null, bottom: null };
		applied = '';
		delete scroller.dataset.scrollUnder;
		delete scroller.dataset.edges;
	};

	const tell = (next: Under) => {
		under = next;
		const text = Object.values(next).join();
		if (text !== told) report(next);
		told = text;
	};

	// Whether the content goes on past each end. The pull does not change it.
	const where = () => {
		const { scrollTop, clientHeight, scrollHeight } = scroller;
		return { above: scrollTop > 1, below: scrollTop + clientHeight < scrollHeight - 1 };
	};

	const past = ({ above, below } = where()) => {
		// What theme.css reads where CSS cannot follow the scroll.
		// Written on a change only: a scroll runs this on every frame.
		const past = [above && 'top', below && 'bottom'].filter(Boolean).join(' ');
		if (past !== (scroller.dataset.past ?? '')) scroller.dataset.past = past;
		tell({ ...under, above, below });
	};

	const apply = (next: Room, found: Parts) => {
		const ends = ENDS.filter((end) => next[end] !== null);
		// With the width, as a breakpoint can change the scroller's own padding.
		const key = ends.length
			? `${found.frame.clientWidth},${ends.map((end) => `${end}:${next[end]}`)}`
			: '';
		const same = floats.every(({ node }) => node === found.header || node === found.footer);
		if (key === applied && same) return;
		reset();
		if (!ends.length) return;
		// Its own padding keeps its content clear: no child of the user's is touched.
		const style = getComputedStyle(scroller);
		const own = { top: parseFloat(style.paddingTop), bottom: parseFloat(style.paddingBottom) };
		for (const end of ends) {
			const by = next[end]!;
			const float = end === 'top' ? found.header : found.footer;
			if (by && float) {
				float.dataset.floats = end;
				if (drag?.()) float.dataset.pass = '';
				floats.push({ node: float, release: handOn(float, scroller, drag) });
			}
			write(`margin-${end}`, `${-by}px`);
			write(`--scroll-edge-clear-${end}`, `${by}px`);
			write(`padding-${end}`, `${own[end] + by}px`);
			write(`scroll-padding-${end}`, `calc(${by}px + var(--scroll-edge-ramp, 1.5rem))`);
		}
		scroller.dataset.scrollUnder = ends.join(' ');
		scroller.dataset.edges = 'beside';
		// The box around the scroller and its edges: theme.css asks it to keep their blur's mask.
		framed = found.frame;
		framed.dataset.scrollFrame = '';
		// Marked for theme.css to hand the frame's corner through them.
		for (const node of [scroller, found.header, found.footer]) {
			for (let box = node?.parentElement; box && box !== framed; box = box.parentElement) {
				box.dataset.scrollBox = '';
				boxes.push(box);
			}
		}
		room = next;
		applied = key;
	};

	// After the browser's own layout, so reading it costs nothing. What overflows is the same
	// pulled or not, as the scroller grows by as much as its content.
	const update = () => {
		const found = parts();
		// One that holds all it has is left as it was. So is one whose height the pull cannot
		// change: it would move, and take the footer with it.
		const style = getComputedStyle(scroller);
		const scrolls =
			scroller.scrollHeight > scroller.clientHeight + 1 &&
			style.maxHeight === 'none' &&
			style.flexGrow !== '0';
		// All is read before anything is written, so nothing is laid out twice.
		const at = scrolls ? where() : undefined;
		if (found && scrolls) apply(measure(scroller, found, room), found);
		else reset();
		if (!applied) return tell(NONE);
		under = { ...under, ...room };
		past(at);
	};

	// A panel's first two frames are its busiest: it mounts, then the page behind it turns inert,
	// and what reads its size there (a drawer does) would lay it out twice after the pull. The third
	// one is free, and nothing moves in between: at rest it shows the same either way.
	let ready = false;
	let waiting = 0;
	const wait = (frames: number) =>
		(waiting = requestAnimationFrame(() => {
			if (frames > 1) return wait(frames - 1);
			ready = true;
			update();
		}));
	wait(3);

	// The scroller by its content box, which the pull does not change: it never calls itself back.
	const resize = new ResizeObserver(() => ready && update());
	const watch = () => {
		resize.disconnect();
		const found = parts();
		for (const node of [found?.frame, found?.header, found?.footer])
			if (node) resize.observe(node, { box: 'border-box' });
		resize.observe(scroller);
		for (const child of renderedChildren(scroller)) resize.observe(child);
	};
	// The edges this asked for come and go in the same box: they are no news.
	const news = (record: MutationRecord) =>
		record.type === 'attributes' ||
		[...record.addedNodes, ...record.removedNodes].some(
			(node) => node instanceof Element && !node.hasAttribute('data-scroll-edge')
		);
	const mutation = new MutationObserver((records) => {
		if (records.some((record) => record.type === 'attributes')) reset();
		if (records.some(news)) watch();
	});
	mutation.observe(scroller, { childList: true, attributeFilter: ['class'] });
	const frame = parts()?.frame;
	if (frame) mutation.observe(frame, { childList: true });
	if (scroller.parentElement && scroller.parentElement !== frame)
		mutation.observe(scroller.parentElement, { childList: true });
	watch();

	const listeners = new AbortController();
	scroller.addEventListener('scroll', () => past(), { passive: true, signal: listeners.signal });

	// A panel that has been dragged says so: its blur comes back after it lands (theme.css).
	const panel = scroller.closest<HTMLElement>('[data-drawer-content]');
	const drags = new MutationObserver(() => {
		if (panel?.hasAttribute('data-swiping')) panel.dataset.swiped = '';
	});
	if (panel) drags.observe(panel, { attributeFilter: ['data-swiping'] });

	return () => {
		cancelAnimationFrame(waiting);
		listeners.abort();
		drags.disconnect();
		mutation.disconnect();
		resize.disconnect();
		reset();
		delete scroller.dataset.past;
	};
}

/**
 * Hands `scroller` the wheel and the drag that start on `float`. Where a float holds nothing to
 * press the pointer goes through it (theme.css) and the browser scrolls on its own, momentum and
 * all; over what it holds they would scroll nothing, or the page behind. Listened on the float
 * alone: a listener that can prevent, on an ancestor of the scroller, would hold up every scroll.
 */
export function handOn(float: HTMLElement, scroller: HTMLElement, drag?: () => boolean) {
	let finger: { x: number; y: number } | null = null;
	// Whether it had anywhere to go: at an end the browser keeps the event, as for any scroller.
	const scroll = (by: number) => {
		const from = scroller.scrollTop;
		scroller.scrollBy({ top: by, behavior: 'instant' });
		return scroller.scrollTop !== from;
	};
	const wheel = (event: WheelEvent) => {
		if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
		if (scroll(event.deltaY * (event.deltaMode ? 16 : 1))) event.preventDefault();
	};
	const touch = (event: TouchEvent) => {
		const point = event.touches[0];
		finger = drag?.() ? { x: point.clientX, y: point.clientY } : null;
	};
	const move = (event: TouchEvent) => {
		if (!finger) return;
		const { clientX: x, clientY: y } = event.touches[0];
		if (Math.abs(finger.y - y) > Math.abs(finger.x - x) && scroll(finger.y - y))
			event.preventDefault();
		finger = { x, y };
	};

	const listeners = new AbortController();
	const options = { passive: false, signal: listeners.signal };
	float.addEventListener('wheel', wheel, options);
	float.addEventListener('touchstart', touch, { passive: true, signal: listeners.signal });
	float.addEventListener('touchmove', move, options);
	return () => listeners.abort();
}

/** `scrollUnder` for the body of a drawer or of a dialog, under its own header and footer. */
export const underOverlay = (report: (under: Under) => void) => (body: HTMLElement) =>
	scrollUnder(body, {
		parts: () => overlayParts(body),
		// A sheet is closed by the drag that would scroll it from its title.
		drag: () => !/^(top|bottom)$/.test(overlayParts(body)?.frame.dataset.side ?? ''),
		report
	});

/**
 * The parts around the body of a drawer or of a dialog: the panel, and its own header and footer.
 * Marked by them (`data-overlay-header`, `data-overlay-footer`), thus a form or a wrapper around
 * the body changes nothing.
 */
export function overlayParts(body: HTMLElement): Parts | null {
	const selector = '[role="dialog"], [role="alertdialog"]';
	const frame = body.closest<HTMLElement>(selector);
	if (!frame) return null;
	const own = (name: string) =>
		[...frame.querySelectorAll<HTMLElement>(`[data-overlay-${name}]`)].find(
			(node) => node.closest(selector) === frame
		) ?? null;
	return { frame, header: own('header'), footer: own('footer') };
}
