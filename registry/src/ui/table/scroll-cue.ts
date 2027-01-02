/**
 * What a table's frame needs to know of its columns, for its styles and its two Scroll Edges:
 *
 * - whether they overflow (`data-overflow-x`), and from which side something has scrolled under
 *   (`data-more-start`);
 * - the column that names the row (`rowHeader`, or the first), which stays at the start
 *   (`data-table-lead-column`). A table with pinned columns of its own is left as its author set it;
 * - how much of each side the columns that stay take (`--table-pin-left`, `--table-pin-right`),
 *   so each edge starts where they end;
 * - on a narrow frame, which cells are long enough to go to two lines (`data-table-wraps`), and
 *   whether the table has to scroll anyway, each column then as wide as its words
 *   (`data-table-natural`).
 *
 * It measures when a width changes, and once more after the heights settle, as new rows can wrap
 * without changing one. Never as the table scrolls.
 */
// A column wider than this share of the frame would leave nothing to scroll the rest in.
const MOST = 0.6;
// A line of a cell, and a little: rows this much taller wrapped than not go over two lines.
const LINE = 24;
const SETTLE = 200;
// In rem: the frame's container query (styles.ts), and the words a cell keeps on one line.
const NARROW = 30;
const SHORT = 8;

export function scrollCue(frame: HTMLElement, report: (overflows: boolean) => void) {
	if (typeof ResizeObserver === 'undefined') return;

	const table = () => frame.querySelector<HTMLTableElement>('table:not([data-fold-ghost])');
	const follow = () => {
		frame.toggleAttribute('data-stuck', frame.scrollTop > 0);
		// Right to left, the scroll runs down from 0.
		frame.toggleAttribute('data-more-start', Math.abs(frame.scrollLeft) > 0.5);
	};

	// The column that stays is told to the table, and theme.css finds its cells (`table-lead`):
	// nothing is written on them, thus rows that come as a table scrolls cost nothing.
	const find = (node: HTMLTableElement, heads: HTMLElement[], overflows: boolean) => {
		const head = heads.find((cell) => 'rowHeader' in cell.dataset) ?? heads[0];
		const keeps =
			overflows &&
			head &&
			getComputedStyle(node).display !== 'block' &&
			!heads.some((cell) => cell.dataset.pinned) &&
			head.offsetWidth <= frame.clientWidth * MOST;
		if (keeps) node.dataset.tableLeadColumn = head.dataset.columnIndex;
		else delete node.dataset.tableLeadColumn;
	};

	/** What the columns that stay cover at each side: none where there is nothing to scroll. */
	const covered = (heads: HTMLElement[], overflows: boolean) => {
		let left = 0;
		let right = 0;
		for (const head of overflows ? heads : []) {
			const style = getComputedStyle(head);
			if (style.position !== 'sticky') continue;
			if (style.left !== 'auto') left += head.offsetWidth;
			else if (style.right !== 'auto') right += head.offsetWidth;
		}
		frame.style.setProperty('--table-pin-left', `${left}px`);
		frame.style.setProperty('--table-pin-right', `${right}px`);
	};

	const tallest = (node: HTMLTableElement) =>
		Math.max(
			0,
			...[...node.querySelectorAll<HTMLElement>(':scope > tbody > tr')]
				.slice(0, 30)
				.map((row) => row.offsetHeight)
		);

	// Read off the text alone, not off the layout: a cell's box is as wide as its column.
	const pen = document.createElement('canvas').getContext('2d');
	const mark = (node: HTMLTableElement, narrow: boolean, rem: number) => {
		const cells = [
			...node.querySelectorAll<HTMLElement>(
				':scope > tbody > tr:not([data-empty], [data-table-section]) > :is(td, th)'
			)
		];
		const long = new Set(
			cells.filter((cell) => {
				if (!narrow || !pen) return false;
				const { fontWeight, fontSize, fontFamily } = getComputedStyle(cell);
				pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
				return pen.measureText(cell.textContent?.trim() ?? '').width > SHORT * rem;
			})
		);
		for (const cell of cells) cell.toggleAttribute('data-table-wraps', long.has(cell));
	};

	// On a narrow frame: wrapped into it if that fits on two lines a cell, and as wide as its words
	// if not. A wide one is left alone.
	const size = (node: HTMLTableElement, overflows: () => boolean) => {
		node.removeAttribute('data-table-natural');
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const style = getComputedStyle(node);
		// A fixed layout has no width of its words: its widest is as wide as the browser goes.
		const narrow =
			frame.clientWidth < NARROW * rem && style.tableLayout === 'auto' && style.display !== 'block';
		mark(node, narrow, rem);
		if (!narrow) return;
		const fits = !overflows();
		const wrapped = tallest(node);
		node.setAttribute('data-table-natural', '');
		if (fits && wrapped - tallest(node) <= LINE) node.removeAttribute('data-table-natural');
	};

	const measure = () => {
		const node = table();
		if (!node) return;
		// Measuring narrows the table for a moment, which would lose the place scrolled to.
		const at = frame.scrollLeft;
		const overflows = () => frame.scrollWidth - frame.clientWidth > 1;
		size(node, overflows);
		frame.scrollLeft = at;
		const over = overflows();
		frame.toggleAttribute('data-overflow-x', over);
		const heads = [...node.querySelectorAll<HTMLElement>(':scope > thead > tr > th')];
		find(node, heads, over);
		covered(heads, over);
		follow();
		report(over);
	};

	// At once for a width; a frame easing its height, as rows fold, is let finish first.
	let widths = '';
	let later: ReturnType<typeof setTimeout> | undefined;
	const sizes = new ResizeObserver(() => {
		clearTimeout(later);
		if (`${frame.clientWidth} ${frame.scrollWidth}` === widths) {
			later = setTimeout(measure, SETTLE);
			return;
		}
		measure();
		widths = `${frame.clientWidth} ${frame.scrollWidth}`;
	});
	sizes.observe(frame);
	const track = frame.querySelector(':scope > :not([data-scroll-edge])');
	if (track) sizes.observe(track);
	frame.addEventListener('scroll', follow, { passive: true });

	return () => {
		clearTimeout(later);
		sizes.disconnect();
		frame.removeEventListener('scroll', follow);
	};
}
