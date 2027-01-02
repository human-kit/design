// From the rows of a run to the entries of a history file.

import { median } from '../core/index.mjs';
import { metrics } from '../metrics.mjs';
import { clean } from './meta.mjs';

const round = (value) => Math.round(value * 1000) / 1000;

/** What the machine does with the workload without any library, in ms; null without one. */
export function calibrationOf(...runs) {
	const samples = runs.flatMap((run) => {
		const row = run.rows._calibration?.['cpu.ms'];
		return row ? (row.samples ?? [row.value]) : [];
	});
	return samples.length ? round(median(samples)) : null;
}

/** The value of a row as the history stores it. */
function stored(metric, row, calibration) {
	if (metric.kind !== 'timing') return row.value;
	const value = round(median(row.samples ?? [row.value]));
	// Only what runs in the browser follows the speed of the browser.
	const scaled = calibration && !metric.id.startsWith('ssr.');
	return scaled ? { value, relative: round(value / calibration) } : value;
}

/**
 * The entry of one subject: `{ values, errors }`. `groups` are those that were measured; a value
 * of another group that came for free is not kept.
 */
export function entryOf(run, subject, groups, calibration) {
	const values = {};
	for (const metric of metrics) {
		const row = run.rows[subject]?.[metric.id];
		if (row && groups.includes(metric.group)) {
			values[metric.id] = stored(metric, row, calibration);
		}
	}
	const errors = {};
	for (const error of run.errors) {
		if (error.subject !== subject || !groups.includes(error.group)) continue;
		errors[error.group] ??= clean(error.message);
	}
	return Object.keys(errors).length ? { values, errors } : { values };
}
