import type { Attachment } from 'svelte/attachments';

/**
 * For what floats over an end of a drawer's list, as its title or its foot (`data-floats`). They
 * stand beside the scroller, not in it: on glass its rows are masked away under them, and a mask
 * would take what it holds too. This measures each into `--float-top` or `--float-bottom` on the
 * scroller, and hands it the wheel and the drag that start on a control of theirs.
 */
export const underFloats: Attachment<HTMLElement> = (scroller) => {
	const floats = [
		...scroller.parentElement!.querySelectorAll<HTMLElement>(':scope > [data-floats]')
	];
	const update = () => {
		for (const float of floats)
			scroller.style.setProperty(`--float-${float.dataset.floats}`, `${float.offsetHeight}px`);
	};
	update();
	const resize = new ResizeObserver(update);

	// The rest of a float lets the pointer through to the list; its controls take it, and a scroll
	// that starts on one would go nowhere.
	const listeners = new AbortController();
	const options = { passive: true, signal: listeners.signal };
	let finger = 0;
	for (const float of floats) {
		resize.observe(float);
		float.addEventListener(
			'wheel',
			(event) => {
				if (!event.ctrlKey) scroller.scrollBy(0, event.deltaY * (event.deltaMode ? 16 : 1));
			},
			options
		);
		float.addEventListener('touchstart', (event) => (finger = event.touches[0].clientY), options);
		float.addEventListener(
			'touchmove',
			(event) => {
				scroller.scrollBy(0, finger - event.touches[0].clientY);
				finger = event.touches[0].clientY;
			},
			options
		);
	}

	return () => {
		resize.disconnect();
		listeners.abort();
	};
};
