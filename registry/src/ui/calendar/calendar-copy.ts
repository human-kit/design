/**
 * Still copies of a month's grid, for a swipe to draw beside the real one. They hold no state, no
 * names and no dates a query could find: a picture of the days, in the calendar's own classes.
 */
import type { CalendarContext } from '@human-kit/ui/calendar';

/** What a day says about itself, and a copy says again for the day it stands for. */
const STATES = [
	'data-selected',
	'data-focused',
	'data-focus-visible',
	'data-hovered',
	'data-pressed',
	'data-disabled',
	'data-unavailable',
	'data-outside-month',
	'data-range-start',
	'data-range-end',
	'data-in-range',
	'data-today',
	'data-date',
	'aria-selected',
	'aria-disabled',
	'aria-current',
	'aria-label',
	'role',
	'tabindex'
];

const strip = (node: Element) => STATES.forEach((name) => node.removeAttribute(name));
const pad = (value: number) => String(value).padStart(2, '0');
const iso = (date: Date) =>
	`${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

/** The grid of `group` as it is drawn now, laid over it. Its weekdays stay with the real one. */
export function stillCopy(group: HTMLElement) {
	const table = group.querySelector<HTMLTableElement>(':scope > table:not([data-calendar-copy])')!;
	const copy = table.cloneNode(true) as HTMLTableElement;
	copy.setAttribute('data-calendar-copy', '');
	copy.setAttribute('aria-hidden', 'true');
	copy.removeAttribute('role');
	copy.removeAttribute('aria-label');
	copy.inert = true;
	Object.assign(copy.style, {
		position: 'absolute',
		top: `${table.offsetTop}px`,
		left: `${table.offsetLeft}px`,
		width: `${table.offsetWidth}px`,
		margin: '0',
		pointerEvents: 'none'
	});
	if (copy.tHead) copy.tHead.style.visibility = 'hidden';
	const body = copy.tBodies[0];
	body.style.removeProperty('translate');
	for (const node of body.querySelectorAll('td, td > *')) {
		node.removeAttribute('data-date');
		node.removeAttribute('tabindex');
	}
	group.append(copy);
	return copy;
}

/** The month of the page after, or before, the one that `group` shows, as `group` would draw it. */
export function monthCopy(
	group: HTMLElement,
	calendar: CalendarContext,
	index: number,
	forward: boolean
) {
	const copy = stillCopy(group);
	const body = copy.tBodies[0];
	const row = body.rows[0].cloneNode(false) as HTMLTableRowElement;
	// A day that shows, and not one of the blanks of the months around.
	const source = group.querySelector('td[data-date]')!;

	const shown = calendar.months[index].monthStart;
	const step = calendar.visibleMonths * (forward ? 1 : -1);
	const month = new Date(Date.UTC(shown.getUTCFullYear(), shown.getUTCMonth() + step, 1));
	const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
	// The first weekday of the grid, read off the one that shows.
	const first = new Date(`${calendar.months[0].weeks[0][0].date}T00:00:00Z`).getUTCDay();
	const offset = (month.getUTCDay() - first + 7) % 7;
	const weeks = calendar.showOutsideDays ? 6 : Math.ceil((offset + days) / 7);
	const now = new Date();
	const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

	const rows = Array.from({ length: weeks }, (_, week) => {
		const line = row.cloneNode(false) as HTMLTableRowElement;
		for (let weekday = 0; weekday < 7; weekday++) {
			const number = week * 7 + weekday - offset + 1;
			const date = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), number));
			const value = iso(date);
			const outside = number < 1 || number > days;
			const cell = source.cloneNode(true) as HTMLTableCellElement;
			const day = cell.firstElementChild as HTMLElement;
			const states: Record<string, boolean> =
				outside && !calendar.showOutsideDays
					? { 'data-disabled': true, 'data-outside-month': true }
					: {
							'data-selected': calendar.isSelected(value),
							'data-range-start': calendar.isRangeStart(value),
							'data-range-end': calendar.isRangeEnd(value),
							'data-in-range': calendar.isInRange(value),
							'data-disabled': calendar.isDateDisabled(value) || calendar.isDateUnavailable(value),
							'data-unavailable': calendar.isDateUnavailable(value),
							'data-outside-month': outside,
							'data-today': value === today
						};
			for (const node of [cell, day]) {
				strip(node);
				for (const [name, on] of Object.entries(states)) if (on) node.setAttribute(name, 'true');
			}
			day.textContent = outside && !calendar.showOutsideDays ? '' : String(date.getUTCDate());
			line.append(cell);
		}
		return line;
	});
	body.replaceChildren(...rows);

	// A week that the month that shows has no room for waits until the box has made it.
	const floor = group.parentElement!.getBoundingClientRect().bottom;
	for (const line of rows) {
		if (line.getBoundingClientRect().bottom > floor + 1) line.style.visibility = 'hidden';
	}
	return copy;
}
