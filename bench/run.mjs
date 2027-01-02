#!/usr/bin/env node
/**
 * The benchmark of @human-kit/design. See README.md for the method.
 *
 *   node run.mjs fast      weight, DOM and SSR bytes of every component, hk only, two versions
 *   node run.mjs full      CPU, memory, SSR time and the stress scenarios, hk only, two versions
 *   node run.mjs gate      compares two versions and judges the difference (see metrics.mjs)
 *   node run.mjs backfill  adds versions on npm to history/
 *   node run.mjs compare   hk design against shadcn-svelte, shadcn/ui and MUI
 *   node run.mjs verify    every page renders, mounts without console errors and does its
 *                          interaction
 *   node run.mjs merge <out> <in...>   puts the shards of a run back together
 *   node run.mjs diff <a.json> <b.json> [--deterministic]   the values two files do not share
 *
 * Options
 *   --base <v>, --head <v>   the versions of an A/B (default: latest and worktree); a version is
 *                            `latest`, `x.y.z`, `git:<ref>` or `worktree`
 *   --hk <v>                 the version of hk design in compare and verify (default: worktree)
 *   --out <dir>              where to write (default: results/<command>)
 *   --components <a,b>       only these
 *   --shard <i/n>            one part of n of the components
 *   --phases <a,b>           full: weight, ssr, cpu, ram, load, server, interact, stress, axe
 *                            compare: weight, server, load, interact, stress, axe, profile, ssr,
 *                            cpu, ram
 *   --runs <n>               runs per timing (default: 5)
 *   --throttle <n>           CDP CPU throttling (default: 4)
 *   --apps <a,b>             compare and verify: hk-design, shadcn-svelte, shadcn-react, mui
 *   --label <name>           compare: results/<name>.json (default: run)
 *   --no-build               reuse the apps as they were last built
 *   --headed                 show the browser
 *   --metrics <a,b>          gate, backfill: weight, dom, ssr, ram, cpu, load
 *   --version <x.y.z>        gate: the number of the head (default: from the changesets)
 *   --no-gate                gate: exit 0 even with a regression
 *   --versions <list>        backfill: all (default), a list, or a range a..b
 *   --history <dir>          backfill: where the history files are (default: history/)
 *   --force                  backfill: measure again what is stored
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	commit,
	comparable,
	machineOf,
	prepareComparison,
	prepareHk,
	selected,
	withServers
} from './lib/apps.mjs';
import { newPage, waitHydrated } from './lib/browser.mjs';
import { interact } from './lib/interact.mjs';
import { COMPONENT_PHASES, measureComponents } from './lib/measure.mjs';
import { differences, merge, Results } from './lib/rows.mjs';
import { measureScenarios, SCENARIO_PHASES } from './lib/scenarios.mjs';
import { BENCH, COMPARISON_APPS } from './lib/servers.mjs';
import { runBackfill, runGate } from './lib/session.mjs';
import { interactionOf, loadSpecs } from './lib/specs.mjs';
import { toolchain } from './lib/versions.mjs';

// ---------------------------------------------------------------------------------------------
// Arguments

function parseArgs(argv) {
	const [command, ...rest] = argv;
	const args = {
		command,
		positionals: [],
		base: 'latest',
		head: 'worktree',
		hk: 'worktree',
		out: null,
		components: null,
		shard: null,
		phases: null,
		metrics: null,
		version: null,
		versions: null,
		history: null,
		force: false,
		gate: true,
		runs: null,
		throttle: 4,
		apps: null,
		label: 'run',
		build: true,
		headed: false,
		deterministic: false
	};
	const list = (value) => value.split(',').map((entry) => entry.trim()).filter(Boolean);
	for (let index = 0; index < rest.length; index += 1) {
		const next = () => {
			const value = rest[(index += 1)];
			if (value === undefined) throw new Error(`${rest[index - 1]} needs a value.`);
			return value;
		};
		const option = rest[index];
		const plain = ['--base', '--head', '--hk', '--out', '--label', '--version', '--versions', '--history'];
		if (plain.includes(option)) args[option.slice(2)] = next();
		else if (['--components', '--phases', '--apps', '--metrics'].includes(option)) {
			args[option.slice(2)] = list(next());
		}
		else if (['--runs', '--throttle'].includes(option)) args[option.slice(2)] = Number(next());
		else if (option === '--shard') {
			const [part, of] = next().split('/').map(Number);
			if (!(part >= 1 && part <= of)) throw new Error('--shard is i/n, from 1/n to n/n.');
			args.shard = { part, of };
		} else if (option === '--no-build') args.build = false;
		else if (option === '--no-gate') args.gate = false;
		else if (option === '--force') args.force = true;
		else if (option === '--headed') args.headed = true;
		else if (option === '--deterministic') args.deterministic = true;
		else if (option.startsWith('--')) throw new Error(`Unknown option: ${option}`);
		else args.positionals.push(option);
	}
	return args;
}

// ---------------------------------------------------------------------------------------------
// Running

const writeJson = async (file, value) => {
	await mkdir(path.dirname(file), { recursive: true });
	await writeFile(file, `${JSON.stringify(value, null, '\t')}\n`);
};

const outDir = (args) => path.resolve(args.out ?? path.join(BENCH, 'results', args.command));

// ---------------------------------------------------------------------------------------------
// fast and full

const FAST_PHASES = ['weight'];
const FULL_PHASES = ['weight', 'ssr', 'cpu', 'ram', 'load', 'server', 'interact', 'stress', 'axe'];

async function runVersions(args) {
	const full = args.command === 'full';
	const phases = args.phases ?? (full ? FULL_PHASES : FAST_PHASES);
	const runs = args.runs ?? 5;
	const unknown = phases.filter((phase) => !FULL_PHASES.includes(phase));
	if (unknown.length) throw new Error(`Unknown phase: ${unknown.join(', ')}`);
	const specs = await loadSpecs();
	const components = selected(args, specs);
	const targets = await prepareHk(
		[
			{ side: 'base', spec: args.base },
			{ side: 'head', spec: args.head }
		],
		specs,
		{ rebuild: args.build }
	);
	// The stress scenarios and the whole-app pages are not split: the first shard has them.
	const first = !args.shard || args.shard.part === 1;
	const started = performance.now();

	await withServers(args, targets, async (browser, servers) => {
		for (const server of servers) server.results = new Results();
		const meta = {
			mode: args.command,
			createdAt: new Date().toISOString(),
			commit: commit(),
			machine: machineOf(browser),
			toolchain: await toolchain(),
			phases,
			runs: full ? runs : 1,
			throttle: full ? args.throttle : 1,
			statistic: 'min',
			shard: args.shard
		};
		await measureComponents({
			browser,
			servers,
			specs,
			components,
			kitchenSink: first,
			phases: phases.filter((phase) => COMPONENT_PHASES.includes(phase)),
			runs: full ? runs : 1,
			throttle: full ? args.throttle : 1
		});
		const scenarios = phases.filter((phase) => !COMPONENT_PHASES.includes(phase));
		if (first && scenarios.length && !args.components) {
			await measureScenarios({ browser, servers, phases: scenarios, runs, throttle: args.throttle });
		}
		for (const server of servers) {
			const { version } = server;
			const file = path.join(outDir(args), `${server.name}.json`);
			await writeJson(
				file,
				server.results.toJSON({
					...meta,
					side: server.name,
					subject: '@human-kit/design',
					version: { requested: version.requested, resolved: version.version, packages: version.packages },
					components: components.filter((name) => server.components.has(name)),
					missing: components.filter((name) => !server.components.has(name))
				})
			);
			console.log(`› wrote ${file} (${server.results.errors.length} errors)`);
		}
	});
	console.log(`› measured in ${Math.round((performance.now() - started) / 1000)} s`);
}

// ---------------------------------------------------------------------------------------------
// compare

async function runCompare(options) {
	const args = { ...options, runs: options.runs ?? 5 };
	const specs = await loadSpecs();
	const apps = args.apps ?? COMPARISON_APPS;
	const phases = args.phases ?? ['weight', 'server', 'load', 'interact', 'stress', 'axe', 'profile', 'cpu', 'ram'];
	const targets = [];
	for (const name of apps) {
		if (name === 'hk-design') {
			const [target] = await prepareHk([{ side: 'compare', spec: args.hk }], specs, {
				rebuild: args.build,
				kitchen: comparable(specs)
			});
			targets.push({ ...target, name });
		} else {
			targets.push(await prepareComparison(name, specs, { rebuild: args.build }));
		}
	}
	const file = path.join(BENCH, 'results', `${args.label}.json`);

	await withServers(args, targets, async (browser, servers) => {
		const report = {
			label: args.label,
			createdAt: new Date().toISOString(),
			machine: machineOf(browser),
			runs: args.runs,
			throttle: args.throttle,
			versions: await versions(servers)
		};
		const scenarioArgs = { runs: args.runs, throttle: args.throttle };
		for (const phase of phases.filter((phase) => SCENARIO_PHASES[phase])) {
			console.log(`› ${phase}`);
			const run = SCENARIO_PHASES[phase];
			report[phase] = phase === 'server' ? await run(servers, scenarioArgs) : await run(browser, servers, scenarioArgs);
			await writeJson(file, report);
		}
		// Per component, in the rows format: one file per library.
		const componentPhases = phases.filter((phase) => ['ssr', 'cpu', 'ram'].includes(phase));
		if (componentPhases.length) {
			for (const server of servers) server.results = new Results();
			await measureComponents({
				browser,
				servers,
				specs,
				components: selected(args, specs),
				phases: ['weight', ...componentPhases],
				kitchenSink: false,
				runs: args.runs,
				throttle: args.throttle
			});
			for (const server of servers) {
				await writeJson(
					path.join(BENCH, 'results', args.label, `${server.name}.json`),
					server.results.toJSON({
						mode: 'compare',
						createdAt: report.createdAt,
						machine: report.machine,
						runs: args.runs,
						throttle: args.throttle,
						statistic: 'min',
						subject: server.name,
						version: report.versions[server.name],
						missing: [...specs.keys()].filter((name) => !server.components.has(name))
					})
				);
			}
		}
		await writeJson(file, report);
	});
	console.log(`› wrote ${file}`);
}

async function versions(servers) {
	const packages = {
		'hk-design': ['svelte', '@sveltejs/kit', 'tailwindcss', 'vite'],
		'shadcn-svelte': ['shadcn-svelte', 'bits-ui', 'svelte', '@sveltejs/kit', 'tailwindcss', 'vite'],
		'shadcn-react': ['shadcn', 'radix-ui', 'cmdk', 'react', 'react-dom', 'tailwindcss', 'vite'],
		mui: ['@mui/material', '@mui/x-date-pickers', '@mui/x-tree-view', '@emotion/react', 'react', 'react-dom', 'vite']
	};
	const out = {};
	for (const server of servers) {
		out[server.name] = {};
		const requireFromApp = createRequire(path.join(server.dir, 'package.json'));
		for (const pkg of packages[server.library]) {
			// Read the manifest off node_modules: some packages do not export ./package.json.
			const base = requireFromApp.resolve.paths(pkg).find((dir) => existsSync(path.join(dir, pkg, 'package.json')));
			out[server.name][pkg] = base
				? JSON.parse(await readFile(path.join(base, pkg, 'package.json'), 'utf8')).version
				: 'unresolved';
		}
		if (server.version) {
			out[server.name]['@human-kit/design'] = server.version.version;
			out[server.name]['@human-kit/ui'] = server.version.packages['@human-kit/ui'];
		}
	}
	return out;
}

// ---------------------------------------------------------------------------------------------
// verify

/** One page per component: it renders, mounts, stays quiet and does what its spec says. */
async function verifyComponent(browser, server, name, spec) {
	const problems = [];
	const response = await fetch(`${server.baseUrl}/c/${name}`);
	const html = await response.text();
	if (!response.ok) return [`server render: ${response.status}`];
	if (!html.includes(`data-bench="${name}"`)) problems.push('server render: no section');
	const { context, page, cdp, errors } = await newPage(browser, { timeout: 15_000 });
	try {
		await cdp.send('Performance.enable');
		await page.goto(`${server.baseUrl}/c/${name}`, { waitUntil: 'load' });
		await waitHydrated(page, 300);
		const copies = Math.min(spec.copies ?? 50, 5);
		for (const count of [0, copies, 1]) {
			await page.evaluate(async (count) => {
				window.__bench.setCount(count);
				await window.__nextPaint();
			}, count);
		}
		await page.evaluate(() => window.__bench.setTick(1));
		await page.waitForTimeout(200);
		await page.goto(`${server.baseUrl}/c/${name}`, { waitUntil: 'load' });
		await waitHydrated(page, 300);
		const interaction = interactionOf(spec, server.library);
		try {
			await interact(page, cdp, name, interaction, { timeout: 5000, settle: 200 });
		} catch (error) {
			problems.push(`interaction: ${String(error.message).split('\n')[0]}`);
		}
	} catch (error) {
		problems.push(String(error.message).split('\n')[0]);
	} finally {
		await context.close();
	}
	return [...problems, ...new Set(errors.map((error) => `console: ${error.split('\n')[0].slice(0, 300)}`))];
}

async function runVerify(args) {
	const specs = await loadSpecs();
	const apps = args.apps ?? ['hk-design'];
	const targets = [];
	for (const name of apps) {
		if (name === 'hk-design') {
			const [target] = await prepareHk([{ side: 'verify', spec: args.hk }], specs, { rebuild: args.build });
			targets.push({ ...target, name });
		} else {
			targets.push(await prepareComparison(name, specs, { rebuild: args.build }));
		}
	}
	let failures = 0;
	await withServers(args, targets, async (browser, servers) => {
		for (const server of servers) {
			const names = selected(args, specs).filter((name) => server.components.has(name));
			let passed = 0;
			for (const name of names) {
				const problems = await verifyComponent(browser, server, name, specs.get(name));
				if (problems.length) {
					failures += 1;
					console.log(`✘ ${server.name} ${name}\n    ${problems.join('\n    ')}`);
				} else passed += 1;
			}
			for (const route of ['/kitchen-sink']) {
				const { context, page, errors } = await newPage(browser);
				await page.goto(server.baseUrl + route, { waitUntil: 'load' });
				await waitHydrated(page, 500);
				await context.close();
				if (errors.length) {
					failures += 1;
					console.log(`✘ ${server.name} ${route}\n    ${[...new Set(errors)].join('\n    ').slice(0, 1500)}`);
				}
			}
			console.log(`› ${server.name}: ${passed}/${names.length} components pass`);
			if (server.log.length) console.log(`  server stderr: ${server.log.join('').slice(0, 1500)}`);
		}
	});
	if (failures) process.exitCode = 1;
}

// ---------------------------------------------------------------------------------------------
// merge and diff

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

async function runMerge(args) {
	const [out, ...inputs] = args.positionals;
	if (!inputs.length) throw new Error('merge <out> <in...>');
	await writeJson(path.resolve(out), merge(await Promise.all(inputs.map(readJson))));
	console.log(`› wrote ${out}`);
}

async function runDiff(args) {
	const [a, b] = args.positionals;
	if (!b) throw new Error('diff <a.json> <b.json>');
	const found = differences(await readJson(a), await readJson(b), { deterministic: args.deterministic });
	for (const { subject, metric, a: left, b: right } of found) {
		const change = left && right !== undefined ? ` (${(((right - left) / left) * 100).toFixed(1)}%)` : '';
		console.log(`${subject}\t${metric}\t${left ?? '-'}\t${right ?? '-'}${change}`);
	}
	console.log(`› ${found.length} differences`);
}

const COMMANDS = {
	fast: runVersions,
	full: runVersions,
	gate: runGate,
	backfill: runBackfill,
	compare: runCompare,
	verify: runVerify,
	merge: runMerge,
	diff: runDiff
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const args = parseArgs(process.argv.slice(2));
	if (!COMMANDS[args.command]) {
		console.error(`Give a command: ${Object.keys(COMMANDS).join(', ')}. See the top of run.mjs.`);
		process.exit(1);
	}
	await COMMANDS[args.command](args);
}

