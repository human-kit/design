// The two commands that write history: `gate` compares two versions in one session and judges the
// difference, and `backfill` measures versions on npm, one after the other.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
	compareVersions,
	emptyHistory,
	mergeHistory,
	readHistory,
	verdictMarkdown,
	writeHistory
} from '../core/index.mjs';
import { BREAKING, GROUPS, metrics } from '../metrics.mjs';
import { absenceOf, buildHk, componentsIn, selected, withServers } from './apps.mjs';
import { recomputeVerdicts } from './backfill-verdicts.mjs';
import { buildCells, confirm, notable, suspects } from './gate.mjs';
import { calibrationOf, entryOf } from './history.mjs';
import { measureComponents } from './measure.mjs';
import { HISTORY, machine, published, releaseVersion, tagCommit } from './meta.mjs';
import { judgeStored, limits } from './release.mjs';
import { Results } from './rows.mjs';
import { measureScenarios } from './scenarios.mjs';
import { loadSpecs } from './specs.mjs';
import { BENCH, materialize, toolchain } from './versions.mjs';

/** What is the same on every machine: measured again when the pages of the head change. */
const DETERMINISTIC = /^(weight\.|dom\.|ssr\.html\.)/;

function groupsOf(args, fallback) {
	const groups = args.metrics ?? fallback;
	const unknown = groups.find((group) => !GROUPS.includes(group));
	if (unknown) throw new Error(`Unknown metrics "${unknown}": choose from ${GROUPS.join(', ')}`);
	return GROUPS.filter((group) => groups.includes(group));
}

const toolchainOf = async (ui) => ({
	...(await toolchain()),
	node: process.versions.node.split('.')[0],
	zlib: process.versions.zlib,
	'@human-kit/ui': ui
});

/**
 * One measurement of the built targets. Returns `{ rows, errors }` for each, by name. `stress`
 * adds the scenarios that the groups have.
 */
async function measure(args, targets, specs, { names, groups, rounds, stress = false }) {
	const has = (...wanted) => wanted.some((group) => groups.includes(group));
	const phases = [
		has('weight', 'dom', 'ssr') && 'weight',
		has('ssr') && 'ssr',
		has('cpu') && 'cpu',
		has('ram') && 'ram'
	].filter(Boolean);
	const scenarios = stress
		? [has('ssr') && 'server', has('load') && 'load', has('cpu') && 'interact', has('cpu') && 'stress']
		: [];
	const runs = {};
	await withServers(args, targets, async (browser, servers) => {
		for (const server of servers) server.results = new Results();
		await measureComponents({
			browser,
			servers,
			specs,
			components: names,
			kitchenSink: false,
			phases,
			runs: rounds,
			// Memory is not a timing: three runs are enough to drop a disturbed one.
			ramRuns: Math.min(rounds, 3),
			throttle: args.throttle
		});
		const wanted = scenarios.filter(Boolean);
		if (wanted.length) {
			await measureScenarios({
				browser,
				servers,
				phases: wanted,
				runs: rounds,
				throttle: args.throttle
			});
		}
		for (const server of servers) {
			runs[server.name] = {
				rows: server.results.toJSON({}).rows,
				errors: server.results.errors
			};
		}
	});
	return runs;
}

/** The subjects of a run that are not components and that the gate judges. */
const scenariosOf = (...runs) => [
	...new Set(
		runs.flatMap((run) =>
			Object.keys(run.rows).filter((s) => s.startsWith('stress/') || s === '_kitchen-sink')
		)
	)
];

const merged = (entry, other) => {
	const errors = { ...entry.errors, ...other.errors };
	const values = { ...entry.values, ...other.values };
	return Object.keys(errors).length ? { values, errors } : { values };
};

// ---------------------------------------------------------------------------------------------
// gate

export async function runGate(args) {
	const specs = await loadSpecs();
	const groups = groupsOf(args, GROUPS);
	const rounds = args.runs ?? 7;
	const timed = groups.some((group) => ['ssr', 'cpu', 'load'].includes(group));
	if (timed && rounds < 7) console.log('warning: with fewer than 7 runs a timing cannot fail');

	const base = await materialize(args.base, 'base');
	const head = await materialize(args.head, 'head');
	const version = args.version ?? releaseVersion(head, base);
	const ui = { base: base.packages['@human-kit/ui'], head: head.packages['@human-kit/ui'] };
	console.log(`› gate: ${base.version} (ui ${ui.base}) against ${version} (ui ${ui.head})`);

	const runnable = {
		base: componentsIn(specs, base.components),
		head: componentsIn(specs, head.components)
	};
	// Both sides are built with the same pages: a page that only one side has would move the
	// shared chunks, and with them the weight of every other component.
	const shared = runnable.head.filter((name) => runnable.base.includes(name));
	const names = selected(args, specs);
	const absent = { base: new Map(), head: new Map() };
	for (const name of names) {
		for (const [side, version] of [
			['base', base],
			['head', head]
		]) {
			const why = absenceOf(specs.get(name), name, version.components);
			if (why) absent[side].set(name, why);
		}
	}
	const stress = !args.components && (!args.shard || args.shard.part === 1);

	const targets = [];
	for (const side of [base, head]) {
		targets.push(await buildHk(side, specs, { pages: shared, kitchen: shared }));
	}
	const compared = names.filter((name) => shared.includes(name));
	const options = { names: compared, groups, rounds, stress };
	const first = await measure(args, targets, specs, options);
	const gone = names.filter((name) => absent.head.has(name) && !absent.base.has(name));
	let cells = buildCells(
		[...compared, ...gone, ...scenariosOf(first.base, first.head)],
		groups,
		first.base,
		first.head,
		absent
	);

	// What looks worse and depends on the machine is measured again before it can fail.
	const again = suspects(cells);
	if (again.subjects.length) {
		console.log(`› measuring again: ${again.groups.join(', ')} of ${again.subjects.join(', ')}`);
		const subjects = again.subjects.filter((subject) => compared.includes(subject));
		const second = await measure(args, targets, specs, {
			names: subjects,
			groups: again.groups,
			rounds,
			stress: again.subjects.length > subjects.length
		});
		cells = confirm(
			cells,
			buildCells(again.subjects, again.groups, second.base, second.head, absent)
		);
	}

	// The history of a version is of all its pages, as the backfill measures it. When the head has
	// more than the base, it is built again with all of them.
	let whole = null;
	const fresh = names.filter((name) => runnable.head.includes(name) && !shared.includes(name));
	if (runnable.head.length > shared.length) {
		const target = await buildHk(head, specs, { pages: runnable.head, kitchen: shared });
		const own = names.filter((name) => runnable.head.includes(name));
		const sizes = groups.filter((group) => ['weight', 'dom', 'ssr'].includes(group));
		whole = (await measure(args, [target], specs, { names: own, groups: sizes, rounds: 1 })).head;
		if (fresh.length) {
			const rest = groups.filter((group) => !['weight', 'dom'].includes(group));
			if (rest.length) {
				const timings = (
					await measure(args, [target], specs, { names: fresh, groups: rest, rounds })
				).head;
				for (const name of fresh) whole.rows[name] = { ...timings.rows[name], ...whole.rows[name] };
				whole.errors.push(...timings.errors);
				whole.rows._calibration ??= timings.rows._calibration;
			}
			const none = { rows: {}, errors: [] };
			cells.push(...buildCells(fresh, groups, none, whole, { base: absent.base, head: absent.head }));
		}
	}

	const calibration = calibrationOf(first.base, first.head);
	const components = {};
	for (const name of names) {
		if (!runnable.head.includes(name)) {
			components[name] = { absent: absent.head.get(name) };
			continue;
		}
		let entry = entryOf(compared.includes(name) ? first.head : whole, name, groups, calibration);
		if (whole) {
			const sizes = entryOf(whole, name, groups, calibration);
			const values = Object.entries(sizes.values).filter(([id]) => DETERMINISTIC.test(id));
			entry = merged(entry, { values: Object.fromEntries(values), errors: sizes.errors });
		}
		components[name] = entry;
	}
	for (const subject of scenariosOf(first.head)) {
		components[subject] = entryOf(first.head, subject, groups, calibration);
	}

	const part = {
		version,
		against: base.version,
		shard: args.shard ?? { part: 1, of: 1 },
		groups,
		names: names.filter((name) => runnable.head.includes(name)),
		expected: args.components ?? runnable.head,
		machine: machine(),
		toolchain: await toolchainOf(ui.head),
		ui,
		calibration,
		components,
		cells: notable(cells)
	};
	const out = path.resolve(args.out ?? path.join(BENCH, 'results', 'gate'));
	await mkdir(out, { recursive: true });
	const file = path.join(out, `part-${part.shard.part}.json`);
	await writeFile(file, `${JSON.stringify(part)}\n`);
	console.log(`› wrote ${file}`);

	const verdict = judgeStored({
		components,
		cells: part.cells,
		toolchain: part.toolchain,
		...limits(),
		version
	});
	console.log(
		verdictMarkdown({ ...verdict, version, against: base.version }, metrics, 'Benchmark')
	);
	if (verdict.status === 'fail' && args.gate) process.exitCode = 1;
}

// ---------------------------------------------------------------------------------------------
// backfill

function versionsOf(text, all) {
	if (!text || text === 'all') return all;
	const range = text.match(/^(.+)\.\.(.+)$/);
	if (range) {
		return all.filter(
			(v) => compareVersions(v, range[1]) >= 0 && compareVersions(v, range[2]) <= 0
		);
	}
	const chosen = text.split(',').map((item) => item.trim());
	const unknown = chosen.find((version) => !all.includes(version));
	if (unknown) throw new Error(`${unknown} is not a stable version on npm`);
	return all.filter((version) => chosen.includes(version));
}

export async function runBackfill(args) {
	const specs = await loadSpecs();
	const groups = groupsOf(args, ['weight', 'dom']);
	const names = selected(args, specs);
	const rounds = args.runs ?? 7;
	const dir = path.resolve(args.history ?? HISTORY);
	const { versions, time } = published();
	const failed = [];
	for (const version of versionsOf(args.versions, versions)) {
		const history = readHistory(dir, version) ?? emptyHistory(version);
		// A value, an error or an absence that is stored already stays, unless --force.
		const todo = names.filter((name) => {
			const entry = history.components[name];
			if (args.force || !entry) return true;
			if (entry.absent) return false;
			return groups.some(
				(group) =>
					!entry.errors?.[group] &&
					!Object.keys(entry.values).some((metric) => metric.startsWith(`${group}.`))
			);
		});
		if (!todo.length) continue;
		const started = performance.now();
		let built;
		let run;
		try {
			const release = await materialize(version, 'backfill');
			const runnable = componentsIn(specs, release.components);
			const target = await buildHk(release, specs, { pages: runnable, kitchen: runnable });
			built = { release, runnable };
			run = (
				await measure(args, [target], specs, {
					names: todo.filter((name) => runnable.includes(name)),
					groups,
					rounds
				})
			).backfill;
		} catch (error) {
			failed.push(version);
			console.error(`✘ ${version}: ${String(error.message).split('\n').slice(0, 8).join('\n')}`);
			continue;
		}
		const { release, runnable } = built;
		const calibration = calibrationOf(run);
		const ui = release.packages['@human-kit/ui'];
		const components = Object.fromEntries(
			todo.map((name) => [
				name,
				runnable.includes(name)
					? entryOf(run, name, groups, calibration)
					: { absent: absenceOf(specs.get(name), name, release.components) }
			])
		);
		const patch = {
			date: time[version],
			commit: tagCommit(version),
			machine: machine(),
			toolchain: await toolchainOf(ui),
			calibration: calibration ? { browser: calibration } : null,
			components
		};
		try {
			writeHistory(dir, mergeHistory({ ...history, ui }, patch, BREAKING));
		} catch (error) {
			// A file does not hold values of two toolchains.
			failed.push(version);
			console.error(`✘ ${version}: ${error.message}`);
			continue;
		}
		const measured = todo.filter((name) => runnable.includes(name));
		const broken = measured.filter((name) => components[name].errors).length;
		console.log(
			`✔ ${version} (ui ${ui}): ${measured.length} measured, ${todo.length - measured.length} absent, ${broken} with errors, ${Math.round((performance.now() - started) / 1000)} s`
		);
	}
	recomputeVerdicts(dir);
	console.log(`› history in ${dir}`);
	if (failed.length) {
		console.error(`› not stored: ${failed.join(', ')}`);
		process.exitCode = 1;
	}
}
