// Whether a version can be published, from its history file. Node only.

import { join } from 'node:path';
import { assess, loadAccepted, loadBudgetLine, loadBudgets } from '../core/index.mjs';
import { BREAKING, metrics } from '../metrics.mjs';
import { BENCH } from './versions.mjs';

/** The two files that the owner edits. */
export const limits = () => ({
	budgets: loadBudgets(join(BENCH, 'budgets.json')),
	budgetLine: loadBudgetLine(join(BENCH, 'budgets.json')),
	accepted: loadAccepted(join(BENCH, 'accepted.json'), metrics)
});

// What `assess` derives from the values and the budgets: it is derived again each time.
const DERIVED = ['over-budget', 'stale-budgets'];

/**
 * The verdict of what a history file holds: `cells` are only the values that changed, and a
 * budget applies to every value of `components`. `toolchain` is that of the values.
 */
export function judgeStored({ components, cells, toolchain, budgets, budgetLine, accepted, version }) {
	const verdict = assess({
		cells: cells.filter((cell) => !DERIVED.includes(cell.status)),
		metrics,
		accepted,
		version
	});
	const measured = Object.entries(components).flatMap(([component, entry]) =>
		metrics
			.filter((metric) => metric.budget)
			.flatMap((metric) => {
				const head = entry.values?.[metric.id];
				return head == null ? [] : [{ component, metric: metric.id, head, status: 'info' }];
			})
	);
	const limited = { cells: measured, metrics, budgets, budgetLine, toolchain, version };
	verdict.failures.push(...assess({ ...limited, breaking: BREAKING }).failures);
	if (verdict.failures.length) verdict.status = 'fail';
	return verdict;
}

/**
 * Returns `{ ok, reasons, verdict }`. `history` is the file of the version, or null. The verdict
 * is judged again against the current budgets and accepted regressions.
 */
export function releaseCheck({ history, version, sourceTree, budgets, budgetLine, accepted }) {
	const refuse = (reason) => ({ ok: false, reasons: [reason], verdict: null });
	if (!history) return refuse(`bench/history/${version}.json does not exist`);
	const stored = history.verdict;
	if (!stored || stored.fromHistory) {
		return refuse('the history file has no verdict from a comparison with the published version');
	}
	const reasons = [];
	if (history.version !== version) reasons.push(`the history file is of ${history.version}`);
	if (stored.complete !== true) reasons.push('the benchmark run was not complete');
	if (sourceTree && stored.sourceTree !== sourceTree) {
		reasons.push('the registry, the CLI or their packages changed after the benchmark ran');
	}
	const verdict = judgeStored({
		components: history.components,
		cells: stored.cells,
		toolchain: history.toolchain,
		budgets,
		budgetLine,
		accepted,
		version
	});
	if (verdict.failures.length) {
		reasons.push(`${verdict.failures.length} regression(s) that are not accepted`);
	}
	return {
		ok: reasons.length === 0,
		reasons,
		verdict: { ...verdict, version, against: stored.against }
	};
}
