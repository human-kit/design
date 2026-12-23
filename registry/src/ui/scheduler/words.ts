/**
 * No name is cut mid letter, by its box or by the event that lies over it: a word wider than what
 * shows is left out, and the line ends where the next event starts. All the events that changed
 * are read together and written together, so a view costs one layout and not one per event.
 */
const queue = new Set<HTMLElement>();
let frame = 0;

const EVENT = '[data-scheduler-event]:not([data-preview])';
const layer = (node: HTMLElement) =>
	Number(node.style.getPropertyValue('--scheduler-event-column'));

/** How much of a line shows before the events above it cover it. */
function room(line: HTMLElement, box: HTMLElement, above: DOMRect[]) {
	const own = line.getBoundingClientRect();
	const rtl = getComputedStyle(box).direction === 'rtl';
	let width = own.width;
	for (const over of above) {
		if (over.bottom <= own.top || over.top >= own.bottom) continue;
		const free = rtl ? own.right - over.right : over.left - own.left;
		width = Math.min(width, Math.max(0, free - 2));
	}
	return width;
}

function flush() {
	frame = 0;
	const titles = [...queue].filter((title) => title.isConnected);
	queue.clear();
	for (const title of titles) {
		for (const part of title.children) (part as HTMLElement).style.display = '';
		title.style.maxWidth = '';
		const time = title.nextElementSibling as HTMLElement | null;
		if (time) {
			time.style.maxWidth = '';
			time.style.display = '';
		}
	}
	const writes = titles.map((title) => {
		const box = title.closest<HTMLElement>('[data-scheduler-event]')!;
		const above =
			box.dataset.view === 'month' || box.dataset.bar
				? []
				: Array.from(box.parentElement!.children as HTMLCollectionOf<HTMLElement>)
						.filter((other) => other.matches(EVENT) && layer(other) > layer(box))
						.map((other) => other.getBoundingClientRect());
		const width = above.length ? room(title, box, above) : title.clientWidth;
		const time = title.nextElementSibling as HTMLElement | null;
		const free = above.length && time ? room(time, box, above) : undefined;
		const lines: [HTMLElement, number][] = [];
		if (width < title.clientWidth) lines.push([title, width]);
		if (time && free !== undefined && free < time.clientWidth) lines.push([time, free]);
		const wide = width
			? (Array.from(title.children) as HTMLElement[]).filter((part) => part.offsetWidth > width + 1)
			: [];
		return { title, time, box, lines, wide };
	});
	for (const { lines, wide } of writes) {
		for (const [line, width] of lines) line.style.maxWidth = `${width}px`;
		for (const part of wide) part.style.display = 'none';
	}
	// The time comes last: under a name, it stays only where the whole of both shows.
	const late = writes.filter(({ title, time, box }) => {
		if (!time || getComputedStyle(title).whiteSpace !== 'normal') return false;
		const cut = title.scrollHeight > title.clientHeight + 1;
		return cut || time.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom;
	});
	for (const { time } of late) time!.style.setProperty('display', 'none', 'important');
}

export function wholeWords(title: HTMLElement) {
	const box = title.closest<HTMLElement>('[data-scheduler-event]')!;
	const fit = () => {
		queue.add(title);
		frame ||= requestAnimationFrame(flush);
	};
	const sizes = new ResizeObserver(fit);
	sizes.observe(box);
	// Again once the events around it have slid to their places.
	const parent = box.parentElement!;
	parent.addEventListener('transitionend', fit);
	return () => {
		sizes.disconnect();
		parent.removeEventListener('transitionend', fit);
		queue.delete(title);
	};
}
