/**
 * The motion of rows that come and go under a row that opens: the embryos of a cycle, the rows of
 * a group. A `<tr>` has no height to ease (its height is its cells'), so the table cannot open
 * the way a collapsible does. What moves instead is everything around the new rows:
 *
 * - the rows under them start where they stood and slide to their new place, uncovering the new
 *   rows as they go (or closing the room of the ones that left);
 * - the new rows fade in under them, and the ones that left fade out there: a copy of them, drawn
 *   where they stood, since the rows themselves are already out of the table;
 * - the frame eases its height, so what sits under the table does not jump.
 *
 * All on the disclosure's clock, 200ms ease-out. Only rows marked `data-fold-row` that come or go
 * start it: any other change, rows changing places in a sort included, is drawn at once, as
 * before. A change made while the last one still plays carries on from where the rows are.
 */

const timing = { duration: 200, easing: 'ease-out' } as const;
const ROWS = 'table-fold-rows';
const FRAME = 'table-fold-frame';

const isFoldRow = (node: Node): node is HTMLTableRowElement =>
	node instanceof HTMLTableRowElement && 'foldRow' in node.dataset;

/**
 * Draws the rows that left where they stood, fading out, under the rows that slide over them.
 * A row is positioned, thus its `offsetTop` is its place in the frame, scrolled or not.
 */
function ghost(
	frame: HTMLElement,
	gone: HTMLTableRowElement[],
	tops: Map<HTMLTableRowElement, number>
) {
	const table = frame.querySelector<HTMLTableElement>('table:not([data-fold-ghost])');
	const first = Math.min(...gone.map((row) => tops.get(row) ?? Infinity));
	if (!table || !Number.isFinite(first)) return;
	// The columns, read off a row that has them all: a section row is one cell across.
	const full = [...table.rows].reduce((most, row) =>
		row.cells.length > most.cells.length ? row : most
	);
	const widths = [...full.cells].map((cell) => cell.offsetWidth);

	const copy = document.createElement('table');
	copy.className = table.className;
	copy.dataset.foldGhost = '';
	copy.setAttribute('aria-hidden', 'true');
	copy.inert = true;
	Object.assign(copy.style, {
		position: 'absolute',
		pointerEvents: 'none',
		tableLayout: 'fixed',
		left: `${table.offsetLeft}px`,
		top: `${first}px`,
		width: `${table.offsetWidth}px`
	});
	const body = document.createElement('tbody');
	for (const row of gone) {
		const clone = row.cloneNode(true) as HTMLTableRowElement;
		clone.removeAttribute('id');
		for (const part of clone.querySelectorAll('[id]')) part.removeAttribute('id');
		[...clone.cells].forEach((cell, index) => {
			if (widths[index] !== undefined) cell.style.width = `${widths[index]}px`;
		});
		body.append(clone);
	}
	copy.append(body);
	// Before the table, so the rows sliding up pass over it.
	frame.prepend(copy);
	copy.animate([{ opacity: 1 }, { opacity: 0 }], timing).finished.then(
		() => copy.remove(),
		() => copy.remove()
	);
}

export function foldRows(frame: HTMLElement) {
	if (typeof MutationObserver === 'undefined' || typeof ResizeObserver === 'undefined') return;

	// Where each row stood in the layout, and how tall the frame was, before the change.
	let tops = new Map<HTMLTableRowElement, number>();
	// The layout's height, not the drawn one: a table in a dialog still growing is drawn short.
	let frameHeight = frame.offsetHeight;

	const rows = () => [
		...frame.querySelectorAll<HTMLTableRowElement>('table:not([data-fold-ghost]) > tbody > tr')
	];
	const snapshot = () => {
		tops = new Map(rows().map((row) => [row, row.offsetTop]));
	};
	snapshot();

	// The observer reports after the layout: by then the mutation below has read the old height.
	// Places move with no row added or gone too: a table that was hidden when it mounted, or one
	// whose rows grew. They are read again then, or the next fold would slide from stale ones.
	const resized = new ResizeObserver(() => {
		frameHeight = frame.offsetHeight;
		snapshot();
	});
	resized.observe(frame);
	const table = frame.querySelector('table');
	if (table) resized.observe(table);

	const changed = new MutationObserver((records) => {
		// The copy of the rows that left is this module's own doing.
		records = records.filter((record) => record.target !== frame);
		// A row that changes places is removed and added at once: it neither came nor went.
		const gone = records.flatMap((record) =>
			[...record.removedNodes].filter(isFoldRow).filter((row) => !row.isConnected)
		);
		const came = records.some((record) =>
			[...record.addedNodes].some((node) => isFoldRow(node) && !tops.has(node))
		);
		if ((gone.length === 0 && !came) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
			snapshot();
			return;
		}
		if (gone.length > 0) ghost(frame, gone, tops);

		const fromHeight = frameHeight;
		for (const animation of frame.getAnimations()) {
			if (animation.id === FRAME) animation.cancel();
		}
		const toHeight = frame.offsetHeight;

		for (const row of rows()) {
			// A row still sliding from the last change: how far it is from its place right now.
			const running = row.getAnimations().find((animation) => animation.id === ROWS);
			let carried = 0;
			if (running) {
				const shown = row.getBoundingClientRect().top;
				running.cancel();
				carried = shown - row.getBoundingClientRect().top;
			}
			const before = tops.get(row);
			if (before === undefined) {
				row.animate([{ opacity: 0 }, { opacity: 1 }], timing);
				continue;
			}
			const offset = before - row.offsetTop + carried;
			if (Math.abs(offset) < 0.5) continue;
			// Opaque while it moves: it passes over the rows it uncovers.
			row.dataset.folding = '';
			const slide = row.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], {
				...timing,
				id: ROWS
			});
			const settle = () => {
				if (!row.getAnimations().some((animation) => animation.id === ROWS)) {
					delete row.dataset.folding;
				}
			};
			slide.addEventListener('finish', settle);
			slide.addEventListener('cancel', settle);
		}

		if (Math.abs(toHeight - fromHeight) > 0.5) {
			// Down only, and `hidden`: the frame stays the box that scrolls, so a wide table keeps the
			// place it was scrolled to. With `clip` it went back to the start for those 200ms.
			frame.animate(
				[
					{ height: `${fromHeight}px`, overflowY: 'hidden' },
					{ height: `${toHeight}px`, overflowY: 'hidden' }
				],
				{ ...timing, id: FRAME }
			);
		}
		snapshot();
	});
	changed.observe(frame, { childList: true, subtree: true });

	return () => {
		changed.disconnect();
		resized.disconnect();
	};
}
