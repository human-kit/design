/**
 * What tells a thumb a table goes on, and keeps each row named while it does. The frame is marked
 * with where it can still scroll (`data-more-start`, `data-more-end`), and the cells of the column
 * that names the row (`rowHeader`, or the first) are marked to stay at the start
 * (`data-table-lead`). A table with pinned columns of its own is left as its author set it.
 */

// A column wider than this share of the frame would leave nothing to scroll the rest in.
const MOST = 0.6;

export function scrollCue(frame: HTMLElement) {
	if (typeof ResizeObserver === 'undefined') return;
	let overflow = 0;
	const table = () => frame.querySelector<HTMLTableElement>('table:not([data-fold-ghost])');

	const follow = () => {
		// Right to left, the scroll runs down from 0.
		const at = Math.abs(frame.scrollLeft);
		frame.toggleAttribute('data-stuck', frame.scrollTop > 0);
		frame.toggleAttribute('data-more-start', at > 0.5);
		frame.toggleAttribute('data-more-end', at < overflow - 0.5);
	};

	// The column that stays, found when sizes change, and marked on the rows as they come.
	let lead: string | undefined;

	const find = () => {
		const node = table();
		if (!node) return;
		const heads = [...node.querySelectorAll<HTMLElement>(':scope > thead > tr > th')];
		const head = heads.find((cell) => 'rowHeader' in cell.dataset) ?? heads[0];
		// Stacked, it is the title of its row's card, whatever the columns do.
		const keeps =
			head &&
			(getComputedStyle(node).display === 'block' ||
				(!heads.some((cell) => cell.dataset.pinned) &&
					head.offsetWidth <= frame.clientWidth * MOST));
		lead = keeps ? head.dataset.columnIndex : undefined;
	};

	const mark = () => {
		for (const cell of table()?.querySelectorAll<HTMLElement>(':scope > * > tr > *') ?? []) {
			const is = lead !== undefined && cell.dataset.columnIndex === lead;
			if (is !== 'tableLead' in cell.dataset) cell.toggleAttribute('data-table-lead', is);
		}
	};

	const measure = () => {
		overflow = frame.scrollWidth - frame.clientWidth;
		frame.toggleAttribute('data-overflow-x', overflow > 0);
		find();
		mark();
		follow();
	};

	// The widths alone: a frame easing its height, as rows fold, changes nothing here.
	let widths = '';
	const sizes = new ResizeObserver(() => {
		const next = `${frame.clientWidth} ${frame.scrollWidth}`;
		if (next === widths) return;
		widths = next;
		measure();
	});
	sizes.observe(frame);
	const node = table();
	if (node) sizes.observe(node);
	// Rows come and go; a virtualized body does as it scrolls, so nothing is measured for them.
	const changes = new MutationObserver((records) => {
		if (records.some((record) => (record.target as Element).closest('thead'))) measure();
		else mark();
	});
	changes.observe(frame, { childList: true, subtree: true });
	frame.addEventListener('scroll', follow, { passive: true });
	return () => {
		sizes.disconnect();
		changes.disconnect();
		frame.removeEventListener('scroll', follow);
	};
}
