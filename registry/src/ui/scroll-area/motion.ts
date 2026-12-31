import { reducedMotion, rubberband, springAt } from '@registry/lib/motion';

// How close a mouse comes to the bar, in px, before the thumb widens to be taken.
const REACH = 14;
// The shortest the thumb gets against an end.
const STUB = 8;
// A wheel has no lift of the finger: the pull is let go once it goes quiet.
const WHEEL_REST = 90;

/**
 * On a scroll bar, what iOS's indicator does that the primitive does not: it shows and widens
 * when a mouse comes near, and shrinks against an end that is pulled past, by wheel, by finger or
 * by the browser's own bounce, and springs back. It writes `data-near` and `data-pulled` on the
 * bar and `--thumb-cut-*` on the thumb, which the variants draw. It also keeps the ends of the
 * track clear of the area's rounded corners (`--thumb-inset-*`).
 */
export function thumbMotion(bar: HTMLElement) {
	const root = bar.parentElement!;
	// Read when used: the primitive writes it after the bar is in the page.
	const vertical = () => bar.dataset.orientation !== 'horizontal';
	const thumb = () => bar.firstElementChild as HTMLElement | null;
	// Looked up when used: a list that brings its own scroller connects it after the bar.
	const scroller = () => root.querySelector<HTMLElement>(':scope > [data-scroll-area-viewport]');

	let pull = 0;
	let frame = 0;
	let idle = 0;
	let last: number | null = null;
	let cut: [number, number] = [0, 0];

	// Where the scroller is from its start, and how far it can go.
	function place(view: HTMLElement) {
		const range = vertical()
			? view.scrollHeight - view.clientHeight
			: view.scrollWidth - view.clientWidth;
		const offset = vertical() ? view.scrollTop : view.scrollLeft;
		const style = getComputedStyle(view);
		// A chat counts from its end, and a right-to-left row from its right: both go negative.
		const reversed = vertical()
			? style.flexDirection === 'column-reverse'
			: style.direction === 'rtl';
		return { range, at: reversed ? range + offset : offset };
	}

	function draw() {
		const node = thumb();
		if (!node) return;
		node.style.setProperty('--thumb-cut-start', `${cut[0]}px`);
		node.style.setProperty('--thumb-cut-end', `${cut[1]}px`);
	}
	// CSS cannot read the area's radius from the bar, so it is measured here. The track starts
	// where the corner ends: the variants take it in by the radius, less the padding they have.
	let inset = '';
	function clearCorners() {
		const style = getComputedStyle(root);
		const right = style.direction !== 'rtl';
		const corners = vertical()
			? [
					right ? style.borderTopRightRadius : style.borderTopLeftRadius,
					right ? style.borderBottomRightRadius : style.borderBottomLeftRadius
				]
			: [style.borderBottomLeftRadius, style.borderBottomRightRadius];
		// A pill-shaped area would leave no track at all.
		const most = (vertical() ? root.clientHeight : root.clientWidth) / 4 || Infinity;
		const [start, end] = corners.map((corner) => `${Math.min(parseFloat(corner) || 0, most)}px`);
		inset = `${start} ${end}`;
		bar.style.setProperty('--thumb-inset-start', start);
		bar.style.setProperty('--thumb-inset-end', end);
	}
	clearCorners();
	// Once more when the primitive has said which way the bar runs.
	queueMicrotask(clearCorners);

	// The primitive writes the `style` of the bar and the thumb whole when they change.
	const redraw = new MutationObserver(() => {
		if (inset && !bar.style.getPropertyValue('--thumb-inset-start')) clearCorners();
		const node = thumb();
		if (node && (cut[0] || cut[1]) && !node.style.getPropertyValue('--thumb-cut-start')) draw();
	});
	redraw.observe(bar, { subtree: true, attributes: true, attributeFilter: ['style'] });

	function show(distance: number) {
		const node = thumb();
		const view = scroller();
		if (!node || !view) return;
		const length = vertical() ? node.offsetHeight : node.offsetWidth;
		const size = vertical() ? view.clientHeight : view.clientWidth;
		const short = Math.min(Math.max(0, length - STUB), rubberband(Math.abs(distance), size));
		// Past the start it gives from its far end, past the end from its near one.
		cut = distance < 0 ? [0, short] : [short, 0];
		draw();
		bar.toggleAttribute('data-pulled', short > 0.5);
	}

	function pulled(distance: number) {
		cancelAnimationFrame(frame);
		if (reducedMotion()) return;
		pull = distance;
		show(pull);
	}

	function release() {
		clearTimeout(idle);
		cancelAnimationFrame(frame);
		if (!pull) return;
		const from = pull;
		let start: number | undefined;
		const step = (time: number) => {
			start ??= time;
			const now = springAt('default', (time - start) / 1000, from);
			pull = Math.abs(now) < 0.5 ? 0 : now;
			show(pull);
			if (pull) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
	}

	// Further past the end the finger or the wheel is already against.
	function push(delta: number) {
		const view = scroller();
		if (!view) return;
		const { range, at } = place(view);
		if (range <= 0 || at < -0.5 || at > range + 0.5) return;
		const against = pull ? Math.sign(pull) : delta > 0 ? 1 : -1;
		if (against > 0 ? at < range - 1 : at > 1) return;
		const next = pull + delta;
		pulled(Math.sign(next) === against ? next : 0);
	}

	// The browser's own bounce, where it has one, says how far past it is.
	function scrolled(event: Event) {
		const view = scroller();
		if (!view || event.target !== view) return;
		const { range, at } = place(view);
		if (at < -0.5) pulled(at);
		else if (at > range + 0.5) pulled(at - range);
		else if (pull && last === null && !idle) release();
	}

	function wheel(event: WheelEvent) {
		if (event.ctrlKey) return;
		const delta = vertical() ? event.deltaY : event.deltaX;
		if (!delta) return;
		push(delta * 0.6);
		clearTimeout(idle);
		idle = window.setTimeout(() => {
			idle = 0;
			release();
		}, WHEEL_REST);
	}

	const point = (event: TouchEvent) =>
		vertical() ? event.touches[0].clientY : event.touches[0].clientX;
	function touchstart(event: TouchEvent) {
		cancelAnimationFrame(frame);
		last = point(event);
	}
	function touchmove(event: TouchEvent) {
		const now = point(event);
		if (last !== null) push(last - now);
		last = now;
	}
	function touchend() {
		last = null;
		release();
	}

	function near(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		const box = bar.getBoundingClientRect();
		const across = vertical() ? event.clientX : event.clientY;
		const [start, end] = vertical() ? [box.left, box.right] : [box.top, box.bottom];
		bar.toggleAttribute('data-near', across >= start - REACH && across <= end + REACH);
	}
	const away = () => bar.removeAttribute('data-near');

	const passive = { passive: true } as const;
	const onRoot = [
		['pointermove', near],
		['pointerleave', away],
		['wheel', wheel],
		['touchstart', touchstart],
		['touchmove', touchmove],
		['touchend', touchend],
		['touchcancel', touchend]
	] as [string, EventListener][];
	for (const [type, listener] of onRoot) root.addEventListener(type, listener, passive);
	// Scroll does not bubble: caught on the way down.
	root.addEventListener('scroll', scrolled, { capture: true, passive: true });

	return () => {
		redraw.disconnect();
		cancelAnimationFrame(frame);
		clearTimeout(idle);
		for (const [type, listener] of onRoot) root.removeEventListener(type, listener);
		root.removeEventListener('scroll', scrolled, { capture: true });
	};
}
