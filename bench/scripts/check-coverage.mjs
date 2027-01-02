#!/usr/bin/env node
/**
 * Fails when a component of the registry has no benchmark: every folder in `registry/src/ui`
 * needs `bench/specs/<name>.mjs`, or a waiver with its reason in `bench/specs/waivers.json`.
 * Part of `pnpm run lint`, so it needs nothing the bench installs.
 */

import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kitImports, LIBRARIES, loadSpecs, loadWaivers } from '../lib/specs.mjs';

const REGISTRY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../registry/src/ui');
const TYPES = ['click', 'hover', 'type', 'press', 'drag', 'scroll', 'upload', 'none'];

export function problemsOf(components, specs, waivers) {
	const problems = [];
	const say = (name, what) => problems.push(`${name}: ${what}`);

	for (const name of components) {
		if (!specs.has(name) && !(name in waivers)) {
			say(name, `no benchmark: add bench/specs/${name}.mjs, or a waiver with its reason in bench/specs/waivers.json`);
		}
	}
	for (const [name, reason] of Object.entries(waivers)) {
		if (!components.includes(name)) say(name, 'waived, but the registry has no such component');
		else if (specs.has(name)) say(name, 'waived and has a spec: remove one');
		if (typeof reason !== 'string' || !reason.trim()) say(name, 'a waiver needs a written reason');
	}
	for (const [name, spec] of specs) {
		if (!components.includes(name)) say(name, 'has a spec, but the registry has no such component');
		if (!spec.hk?.markup) say(name, 'no hk design page');
		else if (!kitImports(spec.hk).includes(name)) say(name, 'its hk design page does not import it');
		for (const block of [spec, ...Object.values(LIBRARIES).map((key) => spec[key])]) {
			const interaction = block?.interaction;
			if (block === spec && !interaction) say(name, 'no interaction (type "none" with a reason if it only shows)');
			if (!interaction) continue;
			if (!TYPES.includes(interaction.type)) say(name, `unknown interaction "${interaction.type}"`);
			else if (interaction.type === 'none' ? !interaction.reason : !(interaction.target && interaction.result)) {
				say(name, interaction.type === 'none' ? '"none" needs a reason' : 'an interaction needs a target and a result');
			}
		}
		for (const [library, key] of Object.entries(LIBRARIES)) {
			const block = spec[key];
			if (key !== 'hk' && !block?.markup && !block?.na) {
				say(name, `say what ${library} has for it: a block, or { na: 'reason' }`);
			}
		}
	}
	return problems.sort();
}

export async function check(registry = REGISTRY) {
	const components = (await readdir(registry, { withFileTypes: true }))
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name);
	return { components, problems: problemsOf(components, await loadSpecs(), await loadWaivers()) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const { components, problems } = await check();
	if (problems.length) {
		console.error(`Benchmark coverage:\n${problems.map((line) => `  ${line}`).join('\n')}`);
		process.exit(1);
	}
	console.log(`Benchmark coverage: ${components.length} components.`);
}
