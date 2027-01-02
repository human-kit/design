// Turns the rows of the two sides of a comparison into judged cells of the gate.

import { confirmSuspect, judge } from '../core/index.mjs';
import { metrics } from '../metrics.mjs';
import { clean } from './meta.mjs';

const firstOf = (group) => metrics.find((metric) => metric.group === group).id;

function sideOf(run, subject, metric) {
	const row = run.rows[subject]?.[metric.id];
	if (!row) return null;
	// A timing is judged by the median of its samples, and by a test on all of them.
	if (metric.kind === 'timing') return { samples: row.samples ?? [row.value] };
	return row.value;
}

const errorOf = (run, subject, group) =>
	run.errors.find((error) => error.subject === subject && error.group === group)?.message;

function cellsOfGroup(subject, group, base, head) {
	const cells = [];
	const error = errorOf(head, subject, group);
	// Something that the published version cannot do either is a fault of the spec.
	const before = errorOf(base, subject, group);
	if (error) {
		cells.push({
			component: subject,
			metric: firstOf(group),
			status: before ? 'warn' : 'broken',
			base: null,
			head: null,
			error: `${group}: ${clean(error)}`
		});
	}
	for (const metric of metrics.filter((item) => item.group === group)) {
		const after = sideOf(head, subject, metric);
		const was = sideOf(base, subject, metric);
		// What could not be measured is said once, above.
		if (after == null && (was == null || error)) continue;
		cells.push({ component: subject, metric: metric.id, ...judge(metric, was, after) });
	}
	return cells;
}

/**
 * `base` and `head` are `{ rows, errors }`. `absent` says, per subject, why a side has no page
 * for it: `{ base: Map, head: Map }`.
 */
export function buildCells(subjects, groups, base, head, absent) {
	return subjects.flatMap((subject) => {
		const gone = absent.head.get(subject);
		if (gone) {
			if (absent.base.has(subject)) return [];
			const metric = firstOf(groups[0]);
			return [
				{ component: subject, metric, status: 'missing', base: null, head: null, error: gone }
			];
		}
		const cells = groups.flatMap((group) => cellsOfGroup(subject, group, base, head));
		// A component that the base does not ship is new. One that it ships but cannot run is not
		// compared, and that must be visible.
		const why = absent.base.get(subject);
		if (why && !why.startsWith('not shipped')) {
			const metric = firstOf(groups[0]);
			const error = `not compared: ${why}`;
			cells.push({
				component: subject,
				metric,
				status: 'missing',
				base: null,
				head: null,
				error
			});
		}
		return cells;
	});
}

const groupOf = (cell) => cell.metric.split('.')[0];
// Memory and load are read from a page that the machine disturbs: a failure is measured again.
const doubtful = (cell) =>
	cell.status === 'suspect' || (cell.status === 'fail' && ['ram', 'load'].includes(groupOf(cell)));

/** The subjects and groups to measure a second time before they can fail. */
export function suspects(cells) {
	const subjects = new Set();
	const groups = new Set();
	for (const cell of cells.filter(doubtful)) {
		subjects.add(cell.component);
		groups.add(groupOf(cell));
	}
	return { subjects: [...subjects], groups: [...groups] };
}

/** Decides each doubtful cell with `second`, the cells of the second measurement. */
export function confirm(cells, second) {
	const again = new Map(second.map((cell) => [`${cell.component} ${cell.metric}`, cell]));
	return cells.map((cell) => {
		if (!doubtful(cell)) return cell;
		const rerun = again.get(`${cell.component} ${cell.metric}`);
		if (cell.status === 'suspect') return confirmSuspect(cell, rerun);
		return rerun?.status === 'fail' ? rerun : { ...cell, status: 'warn' };
	});
}

/** The cells worth keeping: the ones that say something changed or could not be measured. */
export const notable = (cells) =>
	cells.filter((cell) => !['pass', 'new', 'info'].includes(cell.status));
