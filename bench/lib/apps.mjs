// From specs and versions to built apps, and the servers and browser that measure them.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { generateComparison, generateSvelte, librarySpec } from '../scripts/generate.mjs';
import {
	BENCH,
	build,
	COMPARISON_APPS,
	comparisonTarget,
	hkTarget,
	startServer,
	stopServer
} from './servers.mjs';
import { kitImports, notAvailable } from './specs.mjs';
import { materialize, VERSIONS } from './versions.mjs';

/** Why a version has no page for a component, or null when it has one. */
export function absenceOf(spec, name, shipped) {
	if (!shipped.includes(name)) return 'not shipped by this version';
	const needed = kitImports(spec.hk).find((other) => !shipped.includes(other));
	return needed ? `its spec uses ${needed}, which this version does not ship` : null;
}

/** The components of a version that have a spec it can run. */
export const componentsIn = (specs, shipped) =>
	[...specs.keys()].filter((name) => !absenceOf(specs.get(name), name, shipped));

/** One part of n of a list. */
export const sharded = (names, shard) =>
	shard ? names.filter((_, index) => index % shard.of === shard.part - 1) : names;

/** The components that `--components` and `--shard` ask for. */
export function selected(args, specs) {
	let names = [...specs.keys()].sort();
	if (args.components) {
		const unknown = args.components.filter((name) => !specs.has(name));
		if (unknown.length) throw new Error(`No spec for: ${unknown.join(', ')}`);
		names = args.components;
	}
	return sharded(names, args.shard);
}

/** Writes the pages of a materialized version and builds it. */
export async function buildHk(version, specs, { pages, kitchen }) {
	const library = await librarySpec('hk-design');
	const target = hkTarget(version.side, version.dir);
	target.version = version;
	target.components = new Set(pages);
	target.library = 'hk-design';
	await generateSvelte(version.dir, {
		library: { ...library, kit: version.components },
		key: 'hk',
		components: pages,
		kitchen,
		specs
	});
	console.log(`› building ${version.side} (${version.version}, ${pages.length} components)`);
	build(target);
	await writeFile(recordOf(version.side), `${JSON.stringify(version, null, '\t')}\n`);
	return target;
}

/** The state `buildHk` leaves, kept beside the app so that `--no-build` can reuse it. */
const recordOf = (side) => path.join(VERSIONS, side, 'version.json');

/**
 * Writes and builds one hk design app per side. The kitchen sinks hold the components every side
 * has, so that they compare like with like.
 */
export async function prepareHk(sides, specs, { rebuild, kitchen }) {
	const versions = [];
	for (const { side, spec } of sides) {
		if (rebuild) {
			console.log(`› ${side}: ${spec}`);
			versions.push(await materialize(spec, side));
		} else {
			if (!existsSync(recordOf(side))) {
				throw new Error(`Nothing built for "${side}": drop --no-build.`);
			}
			versions.push(JSON.parse(await readFile(recordOf(side), 'utf8')));
		}
	}
	const pages = versions.map((version) => componentsIn(specs, version.components));
	const shared = pages[0].filter(
		(name) => pages.every((own) => own.includes(name)) && (!kitchen || kitchen.includes(name))
	);
	const targets = [];
	for (const [index, version] of versions.entries()) {
		if (rebuild) {
			targets.push(await buildHk(version, specs, { pages: pages[index], kitchen: shared }));
		} else {
			const target = hkTarget(version.side, version.dir);
			Object.assign(target, {
				version,
				components: new Set(pages[index]),
				library: 'hk-design'
			});
			targets.push(target);
		}
	}
	return targets;
}

/** What every comparison library has: the kitchen sink of `compare`, the same in all four apps. */
export const comparable = (specs) =>
	[...specs.keys()].filter((component) =>
		COMPARISON_APPS.every((library) => !notAvailable(specs.get(component), library))
	);

export async function prepareComparison(name, specs, { rebuild }) {
	const target = comparisonTarget(name);
	target.library = name;
	target.components = new Set(
		[...specs.keys()].filter((component) => !notAvailable(specs.get(component), name))
	);
	if (rebuild) {
		await generateComparison(name, { kitchen: comparable(specs) });
		console.log(`› building ${name} (${target.components.size} components)`);
		build(target);
	}
	return target;
}

/** The machine of a results file. History files use the one of meta.mjs, which says less. */
export const machineOf = (browser) => ({
	platform: process.platform,
	release: os.release(),
	node: process.version,
	cpus: os.cpus()[0]?.model,
	cores: os.cpus().length,
	browser: `chromium ${browser.version()}`
});

export const commit = () =>
	spawnSync('git', ['rev-parse', 'HEAD'], { cwd: BENCH, encoding: 'utf8' }).stdout.trim();

/** Starts a browser and one server per target, runs `body`, and stops them all. */
export async function withServers(args, targets, body) {
	const servers = [];
	const browser = await chromium.launch({
		headless: !args.headed,
		args: ['--force-device-scale-factor=1']
	});
	try {
		for (const target of targets) servers.push(await startServer(target));
		const names = servers.map((s) => `${s.name} ${s.baseUrl} (pid ${s.pid})`);
		console.log(`› servers: ${names.join(', ')}`);
		await body(browser, servers);
	} finally {
		await browser.close();
		for (const server of servers) stopServer(server);
	}
}
