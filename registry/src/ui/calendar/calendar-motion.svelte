<script lang="ts">
	import { useCalendarContext } from '@human-kit/ui/calendar';

	/**
	 * Slides the days in from the side the month came from, so a press on an arrow reads as a
	 * step through time and not as a grid that blinks, and eases the month's height when it gains
	 * or loses a week, so what sits under it does not jump. Drawn inside the month's root, by the
	 * calendar and by the pickers' popovers alike; it finds the days from a hidden mark.
	 */
	let mark = $state<HTMLElement | null>(null);

	const calendar = useCalendarContext();
	const start = $derived(calendar.months[0]?.monthStart.getTime() ?? 0);
	const timing = { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
	let last: number | undefined;
	// Taken right before the new month renders, so a prior variant or layout change never leaves a
	// stale height behind.
	let fromHeight: number | null = null;

	$effect.pre(() => {
		const now = start;
		const root = mark?.parentElement;
		fromHeight =
			last !== undefined && last !== now && root ? root.getBoundingClientRect().height : null;
	});

	$effect(() => {
		const now = start;
		const previous = last;
		last = now;
		const root = mark?.parentElement;
		if (!root || previous === undefined || previous === now) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const from = fromHeight;
		fromHeight = null;
		const next = root.getBoundingClientRect().height;
		const dir = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
		const side = (now > previous ? 1 : -1) * dir;
		for (const body of root.querySelectorAll('tbody')) {
			body.animate(
				[
					{ opacity: 0, transform: `translateX(${side * 12}px)` },
					{ opacity: 1, transform: 'none' }
				],
				timing
			);
		}
		if (from !== null && Math.abs(next - from) > 0.5) {
			root.animate(
				[
					{ height: `${from}px`, overflow: 'clip' },
					{ height: `${next}px`, overflow: 'clip' }
				],
				timing
			);
		}
	});
</script>

<span hidden bind:this={mark}></span>
