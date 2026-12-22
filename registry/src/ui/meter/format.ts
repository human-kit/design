/**
 * The number on the way to its value, written as the meter writes it: in percent of the range,
 * or with `format`, and with no more decimals than the value itself has.
 */
export function meterCounter(
	value: number,
	min: number,
	max: number,
	locale: string | undefined,
	format: Intl.NumberFormatOptions | undefined
) {
	const formatter = new Intl.NumberFormat(locale, format ?? { style: 'percent' });
	const target = Math.min(max, Math.max(min, value));
	const places = String(target).split('.')[1]?.length ?? 0;
	return (fill: number) => {
		const now = min + fill * (max - min);
		// The end is the value itself: no rounding of its own on the last frame.
		const shown = Math.abs(now - target) < 1e-9 ? target : Number(now.toFixed(places));
		if (format) return formatter.format(shown);
		return formatter.format(max > min ? (shown - min) / (max - min) : 0);
	};
}
