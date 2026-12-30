// Building a formatter costs far more than using one, and a view asks for the same few.
const cache = new Map<string, Intl.DateTimeFormat>();

export function format(
	date: Date | number,
	locale: string | undefined,
	options: Intl.DateTimeFormatOptions
) {
	const key = `${locale}|${JSON.stringify(options)}`;
	let formatter = cache.get(key);
	if (!formatter) cache.set(key, (formatter = new Intl.DateTimeFormat(locale, options)));
	return formatter.format(date);
}
