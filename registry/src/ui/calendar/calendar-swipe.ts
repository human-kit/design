/**
 * A month under a finger, as on iOS: it follows 1:1 with its neighbour coming in beside it, and let
 * go it lands on the side it was thrown to, on a spring with the speed of the hand. A short swipe
 * turns back, and past the first or the last month there is to see it gives like rubber.
 *
 * Every move writes `translate` and nothing else. The neighbour is a still copy of the grid, made
 * when the swipe begins: no state of the calendar changes until the finger lifts.
 */
import { flushSync } from 'svelte';
import type { CalendarContext } from '@human-kit/ui/calendar';
import { rubberband, springOf, springTo, trackVelocity } from '@registry/lib/motion';
import { monthCopy, stillCopy } from './calendar-copy';

/**
 * A finger's way is read as early as a sheet reads it, so that a swipe is one or the other's; the
 * month moves a little later, so that a tap that wavers is still a tap.
 */
const READ = 4;
const SLACK = 8;
/** The room between a month and the one beside it. */
const GAP = 16;
/** Past this share of the width, or this speed in px a second, the swipe turns the month. */
const SHARE = 0.35;
const THROW = 300;

const style = (x: number) => ({ translate: `${x}px 0` });

type Pane = { group: HTMLElement; body: HTMLElement; next?: HTMLElement; previous?: HTMLElement };

/**
 * `turning` runs the page turn of a swipe, for the caller to draw no motion of its own over it.
 * Returns what a pointer that goes down on the days starts.
 */
export function monthSwipe(
	root: HTMLElement,
	calendar: CalendarContext,
	turning: (turn: () => void) => void
) {
	// The months that are on their way to their place: what they leave behind goes when they land.
	let landing: { panes: Pane[]; leftovers: HTMLElement[] } | undefined;
	let stop: (() => void) | undefined;

	function panesOf(): Pane[] {
		return Array.from(root.querySelectorAll<HTMLElement>('[data-calendar-month]'), (group) => ({
			group,
			body: group.querySelector<HTMLElement>(':scope > table:not([data-calendar-copy]) > tbody')!
		}));
	}

	function settle(panes: Pane[], leftovers: HTMLElement[]) {
		for (const node of leftovers) node.remove();
		for (const { group, body } of panes) {
			body.style.removeProperty('translate');
			group.style.removeProperty('overflow-x');
			group.style.removeProperty('position');
		}
		landing = undefined;
	}

	/** Takes over months still on their way: where they are now. */
	function catchLanding() {
		if (!landing) return 0;
		const { panes, leftovers } = landing;
		const at = springOf(panes[0].body)?.stop().value ?? 0;
		for (const { body } of panes) springOf(body)?.stop();
		settle(panes, leftovers);
		return at;
	}

	return function swipe(event: PointerEvent) {
		stop?.();
		const { pointerId, clientX, clientY } = event;
		const base = catchLanding();
		const rtl = getComputedStyle(root).direction === 'rtl';
		const speed = trackVelocity();
		speed.add(0);
		let panes: Pane[] | undefined;
		let width = 0;
		let origin = clientX;
		let shown = base;
		let blocked = false;
		let across = false;

		/** The page that a movement to `offset` goes to. */
		const forwardAt = (offset: number) => offset < 0 !== rtl;
		const disabled = (forward: boolean) =>
			forward ? calendar.isNextPageDisabled : calendar.isPreviousPageDisabled;

		function begin() {
			// The day under the finger was not pressed after all.
			root.querySelector('[role="button"][data-pressed]')?.removeAttribute('data-pressed');
			panes = panesOf();
			width = panes[0].group.offsetWidth + GAP;
			for (const { group } of panes) {
				group.style.position = 'relative';
				group.style.overflowX = 'clip';
			}
		}

		function draw(offset: number) {
			const forward = forwardAt(offset);
			blocked = offset !== 0 && disabled(forward);
			shown = blocked ? rubberband(offset, width) : Math.max(-width, Math.min(width, offset));
			const side = rtl ? -width : width;
			panes!.forEach((pane, index) => {
				pane.body.style.translate = `${shown}px 0`;
				if (offset && !blocked) {
					const key = forward ? 'next' : 'previous';
					pane[key] ??= monthCopy(pane.group, calendar, index, forward);
				}
				if (pane.next) pane.next.style.translate = `${shown + side}px 0`;
				if (pane.previous) pane.previous.style.translate = `${shown - side}px 0`;
			});
		}

		const copies = () =>
			panes!.flatMap(({ next, previous }) => [next, previous]).filter((node) => !!node);

		/** Lands on the month that shows: back where it was. */
		function back(velocity: number) {
			const current = panes!;
			const leftovers = copies();
			const side = rtl ? -width : width;
			landing = { panes: current, leftovers };
			const runs = current.flatMap(({ body, next, previous }) => [
				springTo(body, { from: shown, to: 0, velocity, style }),
				...(next ? [springTo(next, { from: shown + side, to: side, velocity, style })] : []),
				...(previous
					? [springTo(previous, { from: shown - side, to: -side, velocity, style })]
					: [])
			]);
			land(current, leftovers, runs);
		}

		/** Turns the page: the month that leaves is a still copy, the real one comes in. */
		function turn(velocity: number) {
			const current = panes!;
			const toward = Math.sign(shown);
			const forward = forwardAt(shown);
			const outgoing = current.map(({ group }) => stillCopy(group));
			for (const node of copies()) node.remove();
			turning(() => {
				if (forward) calendar.goToNextPage();
				else calendar.goToPreviousPage();
				flushSync();
			});
			const from = shown - toward * width;
			landing = { panes: current, leftovers: outgoing };
			const runs = current.flatMap(({ body }, index) => {
				outgoing[index].style.translate = `${shown}px 0`;
				return [
					springTo(body, { from, to: 0, velocity, style }),
					springTo(outgoing[index], { from: shown, to: toward * width, velocity, style })
				];
			});
			land(current, outgoing, runs);
		}

		function land(current: Pane[], leftovers: HTMLElement[], runs: ReturnType<typeof springTo>[]) {
			const mine = landing;
			void Promise.all(runs.map((run) => run.finished)).then(() => {
				// A swipe that caught it on its way has settled it already.
				if (landing === mine) settle(current, leftovers);
			});
		}

		const move = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			if (!panes) {
				const x = Math.abs(event.clientX - clientX);
				const y = Math.abs(event.clientY - clientY);
				if (!across) {
					if (x < READ && y < READ) return;
					// Up and down is the page's scroll, or the sheet's drag.
					if (y >= x) return void finish(false);
					across = true;
				}
				if (x < SLACK) return;
				root.setPointerCapture(pointerId);
				root.setAttribute('data-dragging', '');
				// Nothing jumps as the slack is left.
				origin += SLACK * Math.sign(event.clientX - clientX);
				begin();
			}
			const dx = event.clientX - origin;
			speed.add(dx);
			draw(base + dx);
		};

		const finish = (released: boolean, at?: PointerEvent) => {
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('pointercancel', cancel);
			root.removeAttribute('data-dragging');
			stop = undefined;
			if (!panes) {
				// Caught on its way and let go: on it goes.
				if (base) {
					begin();
					draw(base);
					back(0);
				}
				return;
			}
			if (at) speed.add(at.clientX - origin);
			const velocity = released ? speed.get() : 0;
			const toward = Math.sign(shown);
			const thrown = velocity * toward;
			const turns =
				released &&
				!blocked &&
				toward !== 0 &&
				(thrown > THROW || (Math.abs(shown) > width * SHARE && thrown > -THROW / 3));
			if (turns) turn(velocity);
			else back(velocity);
		};

		const up = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			if (panes) swallowClick();
			finish(true, event);
		};
		const cancel = (event: PointerEvent) => {
			if (event.pointerId === pointerId) finish(false);
		};

		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', cancel);
		stop = () => finish(false);
	};
}

/** The click that the browser sends after a drag is not a tap on a day. */
export function swallowClick() {
	const swallow = (event: Event) => {
		event.preventDefault();
		event.stopImmediatePropagation();
	};
	addEventListener('click', swallow, { capture: true, once: true });
	setTimeout(() => removeEventListener('click', swallow, true));
}
