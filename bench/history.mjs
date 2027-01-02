#!/usr/bin/env node
/**
 * The commands on results that are already measured. Node only: the jobs of CI that run them
 * install nothing.
 *
 *   node bench/history.mjs merge --in <dir of parts> [--out <file>] [--summary <file>] [--gate]
 *       puts the shards of one `run.mjs gate` together into the history file of the version;
 *       with --gate, exits 1 on a regression or a missing shard
 *   node bench/history.mjs merge-backfill --in <dir of history files> [--history <dir>]
 *   node bench/history.mjs report [--history <dir>] [--out <dir>]
 *   node bench/history.mjs budgets --from <version | file> [--slack 2%] [--raise] [--write]
 *
 * See README.md. Only the owner of the project writes budgets.json.
 */

import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
	emptyHistory,
	formatValue,
	listHistory,
	loadBudgetLine,
	loadBudgets,
	median,
	mergeHistory,
	parseSlack,
	proposeBudgets,
	readHistory,
	reportHtml,
	reportMarkdown,
	serializeBudgets,
	serializeHistory,
	toolchainLine,
	verdictMarkdown,
	writeHistory
} from './core/index.mjs';
import { BREAKING, GROUPS, metrics } from './metrics.mjs';
import { recomputeVerdicts } from './lib/backfill-verdicts.mjs';
import { headCommit, HISTORY, sourceTree } from './lib/meta.mjs';
import { judgeStored, limits } from './lib/release.mjs';
import { BENCH } from './lib/versions.mjs';

const { values: options, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		in: { type: 'string' },
		out: { type: 'string' },
		summary: { type: 'string' },
		gate: { type: 'boolean', default: false },
		history: { type: 'string', default: HISTORY },
		from: { type: 'string' },
		slack: { type: 'string', default: '2%' },
		raise: { type: 'boolean', default: false },
		write: { type: 'boolean', default: false }
	}
});

function output(file, text, write = writeFileSync) {
	mkdirSync(dirname(resolve(file)), { recursive: true });
	write(file, text);
}

const jsonFiles = (dir) =>
	readdirSync(dir, { recursive: true })
		.map(String)
		.filter((file) => file.endsWith('.json'))
		.sort()
		.map((file) => join(dir, file));

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

function merge() {
	if (!options.in) throw new Error('merge needs --in');
	const parts = jsonFiles(options.in).map(read);
	if (!parts.length) throw new Error(`no partial results in ${options.in}`);
	const [first] = parts;
	if (parts.some((part) => part.version !== first.version || part.against !== first.against)) {
		throw new Error('the partial results are not of one comparison');
	}

	const components = Object.assign({}, ...parts.map((part) => part.components));
	const cells = parts.flatMap((part) => part.cells);
	const calibrations = parts.map((part) => part.calibration).filter((value) => value != null);
	const measured = new Set(parts.flatMap((part) => part.names));
	// Every shard, every component of the head and every group: anything less cannot publish.
	const whole =
		new Set(parts.map((part) => part.shard.part)).size === first.shard.of &&
		first.expected.every((name) => measured.has(name));
	const complete = whole && parts.every((part) => GROUPS.every((g) => part.groups.includes(g)));

	const verdict = judgeStored({
		components,
		cells,
		toolchain: first.toolchain,
		...limits(),
		version: first.version
	});
	const history = {
		...emptyHistory(first.version),
		date: new Date().toISOString(),
		commit: headCommit(),
		machine: first.machine,
		toolchain: first.toolchain,
		calibration: calibrations.length ? { browser: median(calibrations) } : null,
		ui: first.ui,
		components,
		verdict: {
			against: first.against,
			status: verdict.status,
			complete,
			sourceTree: sourceTree(),
			cells: [...verdict.failures, ...verdict.accepted, ...verdict.warnings, ...verdict.improved]
		}
	};
	if (options.out) output(options.out, serializeHistory(history));

	const notes = [];
	if (first.ui.base !== first.ui.head) {
		notes.push(
			`@human-kit/ui went from ${first.ui.base} to ${first.ui.head}: part of the difference can be its own.`
		);
	}
	if (!whole) notes.push('**Some shards gave no result.**');
	const markdown = verdictMarkdown(
		// `complete` is about a release: a pull request measures only what is deterministic.
		{ ...verdict, version: first.version, against: first.against, notes },
		metrics
	);
	console.log(markdown);
	if (options.summary) output(options.summary, markdown, appendFileSync);
	if (process.env.GITHUB_OUTPUT) {
		appendFileSync(
			process.env.GITHUB_OUTPUT,
			`version=${first.version}\nstatus=${verdict.status}\n`
		);
	}
	if (options.gate && (verdict.status === 'fail' || !whole)) process.exitCode = 1;
}

// Puts together the history files of a backfill that ran in shards. `--in` has one folder each.
function mergeBackfill() {
	if (!options.in) throw new Error('merge-backfill needs --in');
	const files = jsonFiles(options.in).filter((file) => /^\d+\.\d+\.\d+\.json$/.test(basename(file)));
	for (const file of files) {
		const shard = read(file);
		const history = readHistory(options.history, shard.version) ?? {
			...emptyHistory(shard.version),
			ui: shard.ui
		};
		// The verdict of a shard is of a part of the components: it is computed again below.
		writeHistory(options.history, mergeHistory(history, { ...shard, verdict: null }, BREAKING));
	}
	recomputeVerdicts(options.history);
	console.log(`${files.length} files merged`);
}

function report() {
	const histories = listHistory(options.history).map((v) => readHistory(options.history, v));
	if (!histories.length) throw new Error(`no history in ${options.history}`);
	const out = options.out ?? join(BENCH, 'out');
	const title = '@human-kit/design benchmarks';
	const shared = { title, histories, metrics, breaking: BREAKING };
	// A change in @human-kit/ui moves the numbers of design: the summary says where it changed.
	const moves = histories.flatMap((history, index) => {
		const before = histories[index - 1]?.ui;
		return before && history.ui && before !== history.ui
			? [`- ${history.version}: ${before} to ${history.ui}`]
			: [];
	});
	const ui = moves.length ? `\n### @human-kit/ui of each version\n\n${moves.join('\n')}\n` : '';
	for (const [name, text] of [
		['report.html', reportHtml(shared)],
		['report.md', `${reportMarkdown(shared)}${ui}`]
	]) {
		output(join(out, name), text);
		console.log(join(out, name));
	}
}

function budgets() {
	if (!options.from) throw new Error('budgets needs --from <version or result file>');
	const source = options.from.endsWith('.json')
		? read(options.from)
		: readHistory(options.history, options.from);
	if (!source) throw new Error(`no history of ${options.from}`);
	const file = join(BENCH, 'budgets.json');
	const line = toolchainLine(source.toolchain, BREAKING);
	const { metric, budgets, changes } = proposeBudgets({
		components: source.components,
		metrics,
		budgets: loadBudgets(file),
		slack: parseSlack(options.slack),
		raise: options.raise,
		line,
		budgetLine: loadBudgetLine(file)
	});
	console.log(`budgets of ${metric}`);
	for (const change of changes) {
		console.log(
			`${change.component}\t${formatValue(change.value, 'B')}\t${formatValue(change.budget, 'B')}\t${change.status}${change.over ? ', over' : ''}`
		);
	}
	if (options.write) {
		writeFileSync(file, serializeBudgets(budgets, './budgets.schema.json', line));
	}
}

const commands = { merge, 'merge-backfill': mergeBackfill, report, budgets };
const command = commands[positionals[0]];
if (!command) {
	console.error(`usage: node bench/history.mjs ${Object.keys(commands).join(' | ')} [options]`);
	process.exit(2);
}
command();
