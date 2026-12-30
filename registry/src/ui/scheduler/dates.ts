// Plain calendar math on `YYYY-MM-DD`, for the parts the kit draws around the primitive: the
// neighbour pages of a swipe and the strip of days.

const DAY_MS = 86_400_000;
const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const parseDay = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY_MS;
export const formatDay = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);
export const weekdayOf = (day: number) => (((day + 4) % 7) + 7) % 7;

export const today = (timeZone?: string) =>
	new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' }).format(new Date());

export const weekdayIndex = (name: unknown) =>
	typeof name === 'number' ? name : WEEKDAYS.indexOf(String(name).slice(0, 3));

/** The first day of the week of a language, Monday where the browser cannot say. */
export function localeFirstDay(locale: string | undefined) {
	try {
		const info = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale) as {
			weekInfo?: { firstDay: number };
			getWeekInfo?: () => { firstDay: number };
		};
		return ((info.getWeekInfo?.() ?? info.weekInfo)?.firstDay ?? 1) % 7;
	} catch {
		return 1;
	}
}

export const weekStart = (day: number, first: number) => day - ((weekdayOf(day) - first + 7) % 7);

/** The date one page before (-1) or after (1), as the primitive's arrows would go. */
export function pageDate(
	date: string,
	view: string,
	step: number,
	{ days = 7, hidden = [] as unknown[] } = {}
) {
	let day = parseDay(date);
	if (view === 'month') {
		const from = new Date(day * DAY_MS);
		const month = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + step, 1));
		const last = new Date(
			Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)
		).getUTCDate();
		month.setUTCDate(Math.min(from.getUTCDate(), last));
		return formatDay(month.getTime() / DAY_MS);
	}
	if (view === 'day') {
		const off = new Set(hidden.map(weekdayIndex));
		do day += step;
		while (off.size < 7 && off.has(weekdayOf(day)));
		return formatDay(day);
	}
	return formatDay(day + step * days);
}
