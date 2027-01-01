import { rubberband, springTo, trackVelocity } from '@registry/lib/motion';

/**
 * Past an end, a mouse drag stretches the slides like rubber and they spring back, as they do
 * under a finger: a finger gets it from the browser, which does not give it to a mouse.
 */
export function rubberEnds(viewport: HTMLElement) {
	const down = (event: PointerEvent) => {
		if (event.pointerType !== 'mouse' || event.button !== 0) return;
		const vertical = viewport.dataset.orientation === 'vertical';
		const axis = vertical ? 'y' : 'x';
		// What is in the slides moves, not the slides: the browser would snap to where they are drawn.
		const items = Array.from(viewport.querySelectorAll<HTMLElement>('[data-carousel-item] > *'));
		const size = vertical ? viewport.clientHeight : viewport.clientWidth;
		// Toward the start of a right-to-left row is to the left.
		const forward = !vertical && getComputedStyle(viewport).direction === 'rtl' ? -1 : 1;
		const style = (value: number) => ({
			translate: vertical ? `0 ${value}px` : `${value}px 0`
		});
		const velocity = trackVelocity();
		const window_ = () => {
			const { padding } = getComputedStyle(viewport);
			return `inset(${padding} round var(--panel-radius, 0.75rem))`;
		};
		let last = vertical ? event.clientY : event.clientX;
		let pull = 0;
		let pulled = false;

		const move = (move: PointerEvent) => {
			const now = vertical ? move.clientY : move.clientX;
			const delta = now - last;
			last = now;
			if (!pull) {
				const atStart = !viewport.hasAttribute(`data-overflow-${axis}-start`);
				const atEnd = !viewport.hasAttribute(`data-overflow-${axis}-end`);
				if (!((atStart && delta * forward > 0) || (atEnd && delta * forward < 0))) return;
				pull = delta;
				pulled = true;
			} else pull = Math.sign(pull + delta) === Math.sign(pull) ? pull + delta : 0;
			const offset = rubberband(pull, size);
			// The window onto the slides keeps the corners of a slide while they are drawn aside.
			if (pull) viewport.style.clipPath = window_();
			velocity.add(offset);
			for (const item of items) item.style.translate = pull ? style(offset).translate : '';
			if (!pull) viewport.style.clipPath = '';
		};
		const up = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
			if (!pulled) return;
			// A pull is not a click on the slide under it.
			const swallow = (click: Event) => {
				click.preventDefault();
				click.stopPropagation();
			};
			window.addEventListener('click', swallow, { capture: true, once: true });
			setTimeout(() => window.removeEventListener('click', swallow, true));
			if (!pull) return;
			const from = rubberband(pull, size);
			const back = items.map(
				(item) => springTo(item, { from, to: 0, velocity: velocity.get(), style }).finished
			);
			Promise.all(back).then(() => (viewport.style.clipPath = ''));
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	};
	// Scroll anchoring follows what is drawn aside, and would scroll the pull away.
	viewport.style.overflowAnchor = 'none';
	viewport.addEventListener('pointerdown', down);
	return () => viewport.removeEventListener('pointerdown', down);
}

/**
 * On a strip of thumbnails: measures the way the ring travels, from the first to the last. CSS
 * then places it by the progress of the carousel, so it follows the finger.
 */
export function thumbnailRing(strip: HTMLElement) {
	const measure = () => {
		const thumbs = strip.querySelectorAll<HTMLElement>('[data-carousel-slide-trigger]');
		const first = thumbs[0];
		const last = thumbs[thumbs.length - 1];
		if (!first || !last) return;
		const values = {
			x: first.offsetLeft,
			y: first.offsetTop,
			width: first.offsetWidth,
			height: first.offsetHeight,
			// The progress of the carousel counts stops, from 0 to this.
			steps: `${Math.max(1, thumbs.length - 1)}`,
			'travel-x': last.offsetLeft - first.offsetLeft,
			'travel-y': last.offsetTop - first.offsetTop
		};
		for (const [key, value] of Object.entries(values)) {
			strip.style.setProperty(`--ring-${key}`, typeof value === 'number' ? `${value}px` : value);
		}
		strip.dataset.ringReady = 'true';
	};
	const sizes = new ResizeObserver(measure);
	sizes.observe(strip);
	const stops = new MutationObserver(measure);
	stops.observe(strip, { childList: true });
	measure();
	return () => {
		sizes.disconnect();
		stops.disconnect();
	};
}

/**
 * On a row of dots: tells the gliding mark how far the last one is, for the way back from it to
 * the first on a loop.
 */
export function countStops(strip: HTMLElement) {
	const count = () => {
		const stops = strip.querySelectorAll('[data-carousel-slide-trigger]').length;
		strip.style.setProperty('--carousel-steps', `${Math.max(0, stops - 1)}`);
	};
	const stops = new MutationObserver(count);
	stops.observe(strip, { childList: true });
	count();
	return () => stops.disconnect();
}
