/** The headings the outline lists, in the reading pane. */
export const TOC_SELECTOR = 'main h2[id], main h3[id]';

/**
 * The id of the heading being read, null at the top where "(Top)" is current. Self-contained
 * (globals only, no imports, no outer names): its source also runs inline in the page, so the
 * first paint already marks the section a reload lands on.
 */
export function activeHeading(selector: string): string | null {
	// The reading pane scrolls, not the window. A heading is current once its top has crossed
	// the line where a click on its link parks it: the pane's top plus its scroll padding and the
	// heading's scroll margin.
	const pane = document.getElementById('main-scroll');
	const list = [...document.querySelectorAll<HTMLElement>(selector)];
	const top = pane?.getBoundingClientRect().top ?? 0;
	const margin =
		(pane ? parseFloat(getComputedStyle(pane).scrollPaddingTop) || 0 : 0) +
		(list[0] ? parseFloat(getComputedStyle(list[0]).scrollMarginTop) || 0 : 0);
	let current: string | null = null;
	for (const el of list) {
		if (el.getBoundingClientRect().top <= top + margin + 1) current = el.id;
		else break;
	}
	// At the bottom the last headings can never reach the line. A link followed there still
	// marks its own heading, as long as that heading is in view.
	if (pane && pane.scrollTop >= pane.scrollHeight - pane.clientHeight - 1) {
		const target = list.find((el) => `#${el.id}` === decodeURIComponent(location.hash));
		const box = pane.getBoundingClientRect();
		const at = target?.getBoundingClientRect().top ?? -Infinity;
		// In view means between the pane's top and bottom: a link followed long before, its
		// heading now scrolled off the top, still sits in the hash and must not win here.
		if (target && at >= box.top && at < box.bottom) current = target.id;
		// Scrolled to the end by hand: the last section is the one being read.
		else current = list.at(-1)?.id ?? current;
	}
	return current;
}

/**
 * `activeHeading` for a scrolling pane, without measuring every heading on every frame. A scroll
 * moves all the headings together, so their offsets in the pane's content are read once, and
 * again only after the pane or its content changed size; a frame reads the pane's `scrollTop`.
 * Reading each heading's box on each frame forced the page's style and layout there, mid-scroll.
 */
export function headingTracker(pane: HTMLElement, selector: string, onChange: () => void) {
	let offsets: { id: string; top: number }[] | null = null;
	let margin = 0;

	const measure = () => {
		const list = [...pane.querySelectorAll<HTMLElement>(selector)];
		// From the top of the pane's content, thus the same at any scroll.
		const origin = pane.getBoundingClientRect().top - pane.scrollTop;
		margin =
			(parseFloat(getComputedStyle(pane).scrollPaddingTop) || 0) +
			(list[0] ? parseFloat(getComputedStyle(list[0]).scrollMarginTop) || 0 : 0);
		return list.map((el) => ({ id: el.id, top: el.getBoundingClientRect().top - origin }));
	};

	// A demo that grows, a font that loads, a narrower window: the headings may have moved.
	const resize = new ResizeObserver(() => {
		offsets = null;
		onChange();
	});
	resize.observe(pane);
	for (const child of pane.children) resize.observe(child);

	return {
		/** The same answer as `activeHeading`, from the offsets. */
		current(): string | null {
			const list = (offsets ??= measure());
			const scroll = pane.scrollTop;
			let current: string | null = null;
			for (const heading of list) {
				if (heading.top - scroll <= margin + 1) current = heading.id;
				else break;
			}
			// At the bottom, as in `activeHeading`: a followed link in view keeps its heading,
			// otherwise the last section is the one being read.
			if (scroll >= pane.scrollHeight - pane.clientHeight - 1) {
				const target = list.find(
					(heading) => `#${heading.id}` === decodeURIComponent(location.hash)
				);
				const at = target ? target.top - scroll : -Infinity;
				if (target && at >= 0 && at < pane.getBoundingClientRect().height) current = target.id;
				else current = list.at(-1)?.id ?? current;
			}
			return current;
		},
		destroy() {
			resize.disconnect();
		}
	};
}

/**
 * Marks the current link of the outline `nav` while the page is parsed. A reload with a fragment
 * lands on its heading: the pane is taken there first, as the shell would after hydration, so the
 * outline and the pane agree from the first paint instead of moving once the scripts load. The
 * outline stays hidden until then (`data-pending`): a paint in the middle of parsing would show
 * it half there and marked at the top.
 */
export function markOutline(
	nav: HTMLElement,
	active: (selector: string) => string | null,
	selector: string
) {
	try {
		const hash = decodeURIComponent(location.hash.slice(1));
		const target = hash ? document.getElementById(hash) : null;
		if (target) target.scrollIntoView();
		const id = active(selector);
		const href = id === null ? '#top' : `#${id}`;
		for (const link of nav.querySelectorAll('a')) {
			// Measuring has already styled the links: without this their colour would fade across.
			link.style.transition = 'none';
			if (link.getAttribute('href') === href) link.setAttribute('data-active', '');
			else link.removeAttribute('data-active');
			void getComputedStyle(link).color;
			link.removeAttribute('style');
		}
	} finally {
		// Whatever happened, the outline must not stay hidden.
		nav.removeAttribute('data-pending');
	}
}

/** The inline form of `markOutline`, run against the element just before the script. */
export const markOutlineScript = () =>
	`<script>(${markOutline.toString()})(document.currentScript.previousElementSibling,${activeHeading.toString()},${JSON.stringify(TOC_SELECTOR)})</script>`;
