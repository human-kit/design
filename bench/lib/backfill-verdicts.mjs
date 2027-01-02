// The verdicts of backfilled history files, from their stored values. Only what does not depend
// on the machine can be compared across two runs, and such a verdict cannot allow a release.

import {
	judge,
	listHistory,
	readHistory,
	sameLine,
	toolchainLine,
	writeHistory
} from '../core/index.mjs';
import { BREAKING, metrics } from '../metrics.mjs';

const comparable = metrics.filter((metric) => metric.kind !== 'timing' && metric.gate !== false);

/** A verdict of a real comparison is kept. */
export function recomputeVerdicts(dir) {
	const versions = listHistory(dir);
	for (let index = 1; index < versions.length; index += 1) {
		const history = readHistory(dir, versions[index]);
		if (history.verdict && !history.verdict.fromHistory) continue;
		const previous = readHistory(dir, versions[index - 1]);
		const lineOf = (file) => toolchainLine(file.toolchain, BREAKING);
		// Nothing is compared across a new major of the toolchain.
		const across = !sameLine(lineOf(previous), lineOf(history));
		const cells = [];
		for (const [name, entry] of across ? [] : Object.entries(history.components)) {
			const before = previous.components[name];
			if (entry.absent || !before || before.absent) continue;
			for (const metric of comparable) {
				const [a, b] = [before.values[metric.id], entry.values[metric.id]];
				if (a == null || b == null) continue;
				const result = judge(metric, a, b);
				if (result.status === 'fail' || result.status === 'improved') {
					cells.push({ component: name, metric: metric.id, ...result });
				}
			}
		}
		history.verdict = {
			against: previous.version,
			status: cells.some((cell) => cell.status === 'fail') ? 'fail' : 'pass',
			fromHistory: true,
			cells
		};
		writeHistory(dir, history);
	}
}
