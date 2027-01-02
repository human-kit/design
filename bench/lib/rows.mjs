/**
 * The results file: `{ meta, rows: { subject: { metric: { value, samples? } } } }`. It only says
 * what was measured; judging a difference is someone else's job.
 *
 * A subject is a component, `_baseline` (the page with no component: absolute values),
 * `_kitchen-sink`, `_calibration` (a workload without any library, to compare machines) or a
 * stress scenario, `stress/<name>`.
 */

/** Every metric, its unit, and whether the same build always gives the same number. */
export const METRICS = {
	'weight.js.gzip': { unit: 'bytes', deterministic: true },
	'weight.js.brotli': { unit: 'bytes', deterministic: true },
	'weight.css.gzip': { unit: 'bytes', deterministic: true },
	'weight.css.brotli': { unit: 'bytes', deterministic: true },
	'dom.elements': { unit: 'count', deterministic: true },
	'ssr.html.bytes': { unit: 'bytes', deterministic: true },
	'ssr.html.gzip': { unit: 'bytes', deterministic: true },
	'ssr.render_ms': { unit: 'ms' },
	'cpu.ms': { unit: 'ms' },
	'cpu.mount_ms': { unit: 'ms' },
	'cpu.mount.script_ms': { unit: 'ms' },
	'cpu.mount.layout_ms': { unit: 'ms' },
	'cpu.mount.style_ms': { unit: 'ms' },
	'cpu.update_ms': { unit: 'ms' },
	'cpu.update.script_ms': { unit: 'ms' },
	'cpu.update.layout_ms': { unit: 'ms' },
	'cpu.update.style_ms': { unit: 'ms' },
	'cpu.interaction_ms': { unit: 'ms' },
	'cpu.interaction.inp_ms': { unit: 'ms' },
	'cpu.interaction.script_ms': { unit: 'ms' },
	'cpu.interaction.layout_ms': { unit: 'ms' },
	'cpu.interaction.style_ms': { unit: 'ms' },
	'ram.heap_mount': { unit: 'bytes' },
	'ram.nodes_mount': { unit: 'count' },
	'ram.listeners_mount': { unit: 'count' },
	'ram.heap_retained': { unit: 'bytes' },
	'ram.nodes_retained': { unit: 'count' },
	'ram.listeners_retained': { unit: 'count' },
	'load.fcp_ms': { unit: 'ms' },
	'load.hydration_ms': { unit: 'ms' },
	'load.tbt_ms': { unit: 'ms' },
	'load.heap_mb': { unit: 'MB' },
	'cpu.remount_ms': { unit: 'ms' },
	'cpu.unmount_ms': { unit: 'ms' },
	'cpu.open_ms': { unit: 'ms' },
	'cpu.scroll_p95_ms': { unit: 'ms' },
	'axe.violations': { unit: 'count', deterministic: true },
	'axe.nodes': { unit: 'count', deterministic: true }
};

const round = (value) => Math.round(value * 100) / 100;

export class Results {
	#rows = new Map();
	errors = [];

	add(subject, metric, ...values) {
		if (!METRICS[metric]) throw new Error(`Unknown metric: ${metric}`);
		const row = this.#rows.get(subject) ?? new Map();
		this.#rows.set(subject, row);
		const samples = row.get(metric) ?? [];
		row.set(metric, samples);
		samples.push(...values.filter((value) => Number.isFinite(value)).map(round));
	}

	/** `group` is the first part of the ids of the metrics that the error stopped. */
	error(subject, error, group) {
		const message = String(error?.message ?? error).split('\n').slice(0, 3).join(' ');
		const known = (entry) =>
			entry.subject === subject && entry.message === message && entry.group === group;
		if (!this.errors.some(known)) this.errors.push({ subject, group, message });
	}

	/**
	 * The headline value is the best run, because a busy machine only ever makes a run slower;
	 * the samples stay for a reader that wants another statistic.
	 */
	toJSON(meta) {
		const rows = {};
		for (const subject of [...this.#rows.keys()].sort()) {
			rows[subject] = {};
			for (const [metric, samples] of this.#rows.get(subject)) {
				if (!samples.length) continue;
				const value = Math.min(...samples);
				const same = samples.every((sample) => sample === samples[0]);
				rows[subject][metric] =
					METRICS[metric].deterministic && same ? { value } : { value, samples };
			}
		}
		return { meta: { ...meta, metrics: METRICS, errors: this.errors }, rows };
	}
}

/** Puts the files of the shards of one run back together. */
export function merge(reports) {
	const results = new Results();
	for (const report of reports) {
		for (const [subject, metrics] of Object.entries(report.rows)) {
			for (const [metric, { value, samples }] of Object.entries(metrics)) {
				// Every shard measures the baseline; a deterministic one counts once.
				if (METRICS[metric].deterministic && subject === '_baseline' && report !== reports[0]) continue;
				results.add(subject, metric, ...(samples ?? [value]));
			}
		}
		for (const { subject, message, group } of report.meta.errors) {
			results.error(subject, message, group);
		}
	}
	const { metrics, errors, shard, ...meta } = reports[0].meta;
	return results.toJSON({ ...meta, shards: reports.length });
}

/**
 * The values two files do not share: `{ subject, metric, a, b }`, where a missing value is
 * undefined. `deterministic` keeps the metrics that must be identical for identical builds.
 */
export function differences(a, b, { deterministic = false } = {}) {
	const out = [];
	const keys = (x, y) => [...new Set([...Object.keys(x ?? {}), ...Object.keys(y ?? {})])].sort();
	for (const subject of keys(a.rows, b.rows)) {
		for (const metric of keys(a.rows[subject], b.rows[subject])) {
			if (deterministic && !METRICS[metric]?.deterministic) continue;
			const left = a.rows[subject]?.[metric]?.value;
			const right = b.rows[subject]?.[metric]?.value;
			if (left !== right) out.push({ subject, metric, a: left, b: right });
		}
	}
	return out;
}
