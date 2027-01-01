<script lang="ts">
	import { Calendar as CalendarPrimitive, useCalendarContext } from '@human-kit/ui/calendar';

	/**
	 * The names over the columns. A name never widens its column: when one of the seven does not
	 * fit, all are written shorter, down to a letter. A screen reader reads them whole either way.
	 */
	const LENGTHS = ['long', 'short', 'narrow'] as const;
	type Length = (typeof LENGTHS)[number];

	let { weekdayStyle, class: className }: { weekdayStyle: Length; class: string } = $props();

	const calendar = useCalendarContext();
	const names = $derived({
		long: calendar.getWeekdayLabels('long'),
		short: calendar.getWeekdayLabels('short'),
		narrow: calendar.getWeekdayLabels('narrow')
	});

	let measured = $state<Length>();
	// Until the columns are measured, and on the server, whole words are not tried: they rarely fit.
	const length = $derived(measured ?? (weekdayStyle === 'long' ? 'short' : weekdayStyle));

	function fit(node: HTMLElement) {
		const cell = node.closest('th');
		const context = document.createElement('canvas').getContext('2d');
		if (!cell || !context) return;
		const wanted = LENGTHS.slice(LENGTHS.indexOf(weekdayStyle));
		const all = names;
		const measure = () => {
			const style = getComputedStyle(cell);
			context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			// Two pixels between a name and its neighbour, or they read as one word.
			const room = cell.clientWidth - 2;
			if (room <= 0) return;
			measured =
				wanted.find((each) => all[each].every((name) => context.measureText(name).width <= room)) ??
				'narrow';
		};
		const observer = new ResizeObserver(measure);
		observer.observe(cell);
		document.fonts.addEventListener('loadingdone', measure);
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener('loadingdone', measure);
		};
	}
</script>

<CalendarPrimitive.GridHeader>
	{#snippet children(_day, longDay)}
		{@const index = names.long.indexOf(longDay)}
		<CalendarPrimitive.HeaderCell class={className} aria-label={longDay}>
			<!-- No width of its own to give the column: the day's size alone sets it. -->
			<span class="flex w-0 min-w-full justify-center whitespace-nowrap" {@attach fit}>
				{names[length][index]}
			</span>
		</CalendarPrimitive.HeaderCell>
	{/snippet}
</CalendarPrimitive.GridHeader>
