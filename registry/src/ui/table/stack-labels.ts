/**
 * The stacked form draws each value after its column's name: the name is written on each cell
 * (`data-label`), read off the header, and drawn by CSS. A screen reader has the header itself.
 */
export function stackLabels(frame: HTMLElement) {
	const write = () => {
		const table = frame.querySelector<HTMLTableElement>('table:not([data-fold-ghost])');
		if (!table) return;
		const names = new Map(
			[...table.querySelectorAll<HTMLElement>(':scope > thead > tr > th')].map((head) => [
				head.dataset.columnIndex,
				head.textContent?.trim() ?? ''
			])
		);
		for (const cell of table.querySelectorAll<HTMLElement>(':scope > tbody > tr > td')) {
			const name = names.get(cell.dataset.columnIndex);
			if (name && cell.dataset.label !== name) cell.dataset.label = name;
		}
	};
	write();
	const changes = new MutationObserver(write);
	changes.observe(frame, { childList: true, subtree: true, characterData: true });
	return () => changes.disconnect();
}
