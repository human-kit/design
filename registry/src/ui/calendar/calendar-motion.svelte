<script lang="ts">
	import { useCalendarContext } from '@human-kit/ui/calendar';

	/**
	 * How a month turns. A finger swiped across the days turns it, as the arrows do. The days
	 * slide in from the side the month came from, so the step reads as one through time and not
	 * as a grid that blinks, and the month's height eases when it gains or loses a week, so what
	 * sits under it does not jump. Drawn inside the month's root, by the calendar and by the
	 * pickers' popovers alike; it finds the days from a hidden mark.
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

	// A swipe goes the way the month comes in: to the left for the next one, mirrored right to
	// left. Only a finger or a pen: a mouse has the arrows, and drags to select text elsewhere.
	$effect(() => {
		const root = mark?.parentElement;
		if (!root) return;
		// Up and down still scroll the page, and two fingers still zoom it.
		root.style.touchAction = 'pan-y pinch-zoom';
		let from: { id: number; x: number; y: number } | null = null;
		const down = (event: PointerEvent) => {
			const onDays = (event.target as Element).closest('[data-calendar-grid]');
			from =
				onDays && event.isPrimary && event.pointerType !== 'mouse'
					? { id: event.pointerId, x: event.clientX, y: event.clientY }
					: null;
		};
		const up = (event: PointerEvent) => {
			if (from?.id !== event.pointerId) return;
			const across = event.clientX - from.x;
			const along = event.clientY - from.y;
			from = null;
			if (calendar.isDisabled || Math.abs(across) < 40) return;
			if (Math.abs(across) < Math.abs(along) * 1.5) return;
			const rtl = getComputedStyle(root).direction === 'rtl';
			if (across < 0 !== rtl) calendar.goToNextPage();
			else calendar.goToPreviousPage();
		};
		const cancel = () => (from = null);
		root.addEventListener('pointerdown', down);
		root.addEventListener('pointerup', up);
		root.addEventListener('pointercancel', cancel);
		return () => {
			root.removeEventListener('pointerdown', down);
			root.removeEventListener('pointerup', up);
			root.removeEventListener('pointercancel', cancel);
		};
	});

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
			// A new last week shows once the box has made room for it: its days take their ink then.
			// It is not cut at the edge nor faded as a row. Chrome compiles a clip, or a fade inside the
			// month's own, on its first use, which held the screen for up to 240ms in the middle of the
			// first change, and a clip on the box took its border, a shadow, along.
			const edge = root.getBoundingClientRect().bottom - (next - from);
			const unseen = { visibility: 'hidden', color: 'transparent' };
			for (const week of next > from ? root.querySelectorAll('tbody tr') : []) {
				if (week.getBoundingClientRect().bottom <= edge) continue;
				for (const day of week.querySelectorAll('*')) {
					if (day.childElementCount > 0) continue;
					day.animate([unseen, { ...unseen, offset: 0.25 }, { offset: 1 }], {
						duration: timing.duration,
						id: 'calendar-week'
					});
				}
			}
			root.animate([{ height: `${from}px` }, { height: `${next}px` }], {
				...timing,
				id: 'calendar-height'
			});
		}
	});
</script>

<span hidden bind:this={mark}></span>
