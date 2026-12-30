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
	// The height the month stood at before it changed: kept as the root resizes, since by the
	// time an effect of this component runs the calendar has already drawn the new month. It
	// follows a height still easing too, so a second step starts from where the first one was.
	// The layout's height, not the drawn one: inside a popover still growing from 98% the drawn
	// one is short, and nothing reports when the scale ends, so the first step eased from there.
	let known: number | null = null;

	$effect(() => {
		const root = mark?.parentElement;
		if (!root || typeof ResizeObserver === 'undefined') return;
		known = root.offsetHeight;
		const observer = new ResizeObserver(() => {
			known = root.offsetHeight;
		});
		observer.observe(root);
		return () => observer.disconnect();
	});

	$effect(() => {
		const now = start;
		const previous = last;
		last = now;
		const root = mark?.parentElement;
		if (!root || previous === undefined || previous === now) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		// The observer reports after the layout, later than this effect: `known` is still the
		// height before the change. A height still easing is stopped first, to read where it lands.
		const from = known;
		for (const animation of root.getAnimations()) {
			if (animation.id === 'calendar-height') animation.cancel();
		}
		const next = root.offsetHeight;
		const dir = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
		const side = (now > previous ? 1 : -1) * dir;
		for (const body of root.querySelectorAll('tbody')) {
			// A step taken while the last one still fades in carries on from there: the days keep
			// the opacity they had reached, and come the part of the way that is left. Started over
			// from nothing, an arrow pressed twice made the grid blink.
			const running = body.getAnimations().find((animation) => animation.id === 'calendar-days');
			const reached = running ? Number(getComputedStyle(body).opacity) : 0;
			running?.cancel();
			body.animate(
				[
					{ opacity: reached, transform: `translateX(${side * 12 * (1 - reached)}px)` },
					{ opacity: 1, transform: 'none' }
				],
				{ ...timing, id: 'calendar-days' }
			);
		}
		if (from !== null && Math.abs(next - from) > 0.5) {
			// Only the bottom edge cuts, and straight: the last week waits under it. `overflow: clip`
			// follows the rounded corners, and Chrome compiles that clip on its first use, which held
			// the screen for 80 to 240ms in the middle of the first change.
			const clipPath = 'inset(-100vmax -100vmax 0 -100vmax)';
			root.animate(
				[
					{ height: `${from}px`, clipPath },
					{ height: `${next}px`, clipPath }
				],
				{ ...timing, id: 'calendar-height' }
			);
		}
	});
</script>

<span hidden bind:this={mark}></span>
