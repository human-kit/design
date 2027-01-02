#!/usr/bin/env node
/**
 * Stops a release whose benchmark is missing or worse than the last published version.
 *
 *   node bench/check-release.mjs <version>
 *
 * BENCH_OVERRIDE_REASON (the `bench_override_reason` input of the Release workflow) publishes
 * anyway and records why. Node only: the job that publishes installs nothing.
 */

import { appendFileSync } from 'node:fs';
import { readHistory, verdictMarkdown } from './core/index.mjs';
import { metrics } from './metrics.mjs';
import { HISTORY, published, sourceTree } from './lib/meta.mjs';
import { limits, releaseCheck } from './lib/release.mjs';

const version = process.argv[2];
if (!version) {
	console.error('usage: node bench/check-release.mjs <version>');
	process.exit(2);
}

const summary = (text) => {
	console.log(text);
	if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
};

if (published().versions.includes(version)) {
	summary(`\`${version}\` is on npm already: nothing to check.`);
	process.exit(0);
}

const { ok, reasons, verdict } = releaseCheck({
	history: readHistory(HISTORY, version),
	version,
	sourceTree: sourceTree(),
	...limits()
});

if (verdict) summary(verdictMarkdown(verdict, metrics, `Benchmark of ${version}`));

const override = process.env.BENCH_OVERRIDE_REASON?.trim();
const list = reasons.map((reason) => `- ${reason}`).join('\n');
if (ok) summary(`The benchmark of \`${version}\` allows the release.`);
else if (override) {
	summary(
		`⚠️ **Published against the benchmark.** Reason given: ${override.replaceAll('\n', ' ')}\n\n${list}`
	);
	console.log('::warning::Release published against the benchmark (bench_override_reason).');
} else {
	summary(`❌ **The benchmark stops this release.**\n\n${list}`);
	process.exit(1);
}
