/** What moves with the time scale: everything past the column of names. */
export const TIMELINE = [
	'[data-gantt-header] > [role="columnheader"]:not([data-gantt-label-header])',
	'[data-gantt-body] > [role="presentation"]',
	'[data-gantt-row] > [role="gridcell"]',
	'[data-gantt-links]',
	'[data-gantt-now]'
].join(',');

export const timelineOf = (chart: Element) =>
	Array.from(chart.querySelectorAll<HTMLElement>(TIMELINE));
