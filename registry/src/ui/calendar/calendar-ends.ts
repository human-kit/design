/**
 * The ends of a chosen range, dragged by a finger, a pen or the mouse. The end goes day by day under
 * the pointer and may pass the other one; the calendar shows the stretch as it would pick it, and
 * reports it once, as the pointer lifts. The keyboard picks as it always did.
 */
import type { CalendarContext } from '@human-kit/ui/calendar';
import { swallowClick } from './calendar-swipe';

/** The day after `day` on the way to `other`. */
function stepToward(day: string, other: string) {
	const date = new Date(`${day}T00:00:00Z`);
	date.setUTCDate(date.getUTCDate() + (day < other ? 1 : -1));
	return date.toISOString().slice(0, 10);
}

/** Whether an end of the range can be taken hold of now. */
export const endsCanMove = (calendar: CalendarContext) =>
	calendar.selectionMode === 'range' &&
	!calendar.isDisabled &&
	!calendar.isReadOnly &&
	!calendar.isPickingEnd &&
	!!calendar.rangeValue?.start &&
	!!calendar.rangeValue.end;

/**
 * Returns what a pointer that goes down on a day starts: nothing, and `false`, off the ends.
 * `adjusting` is told the end that holds still while the other is dragged, and `null` once it is
 * let go and reported.
 */
export function rangeEnds(
	root: HTMLElement,
	calendar: CalendarContext,
	adjusting: (anchor: string | null) => void
) {
	let stop: (() => void) | undefined;

	return function grab(event: PointerEvent) {
		const day = (event.target as Element).closest<HTMLElement>('[data-date]');
		const date = day?.dataset.date;
		if (!date || !endsCanMove(calendar)) return false;
		const { start, end } = calendar.rangeValue!;
		if (date !== start && date !== end) return false;
		const anchor = (date === start ? end : start)!;
		const { pointerId } = event;
		stop?.();
		// A sheet's swipe down reads this as the pointer goes down: a week below is not a way out.
		day.setAttribute('data-hk-swipe-ignore', '');

		let claimed = false;
		let under = date;
		let target = date;
		// The month on screen: taking hold of an end whose other end is elsewhere does not turn to it.
		let view = calendar.months[0].monthStart;
		const stay = () => calendar.showMonth(view.getUTCFullYear(), view.getUTCMonth());

		const claim = () => {
			view = calendar.months[0].monthStart;
			adjusting(anchor);
			// The range opens again from the end that stays, and the other waits for its day.
			calendar.selectDate(anchor);
			stay();
			if (!calendar.isPickingEnd) return false;
			calendar.setHoveredValue(date);
			root.setPointerCapture(pointerId);
			root.setAttribute('data-dragging', '');
			return true;
		};

		const move = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			const over = document
				.elementFromPoint(event.clientX, event.clientY)
				?.closest<HTMLElement>('[data-date]');
			const next = over && root.contains(over) ? over.dataset.date! : undefined;
			if (!next || next === under) return;
			under = next;
			if (!claimed && !(claimed = claim())) return;
			target = reach(next);
		};

		/** Takes the end to `day`, or as near to it as the days in between let it go. */
		const reach = (day: string) => {
			for (let at = day; ; at = stepToward(at, anchor)) {
				calendar.setHoveredValue(at);
				const range = calendar.rangeValue!;
				const edge = (range.start === anchor ? range.end : range.start)!;
				if (edge === at || at === anchor) return edge;
			}
		};

		const finish = (keep: boolean) => {
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('pointercancel', cancel);
			root.removeAttribute('data-dragging');
			day.removeAttribute('data-hk-swipe-ignore');
			stop = undefined;
			if (!claimed) return;
			if (keep && target !== date) {
				calendar.selectDate(target);
				stay();
				calendar.requestFocus();
			} else {
				// The calendar's own way out of a range half picked, with nothing reported.
				calendar.handleCellKeydown(new KeyboardEvent('keydown', { key: 'Escape' }), date);
				calendar.setFocusVisible(false);
				stay();
			}
			adjusting(null);
		};

		const up = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			if (claimed) swallowClick();
			finish(true);
		};
		const cancel = (event: PointerEvent) => {
			if (event.pointerId === pointerId) finish(false);
		};

		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', cancel);
		stop = () => finish(false);
		return true;
	};
}
