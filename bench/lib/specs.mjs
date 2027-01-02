/**
 * Loads the component specs, `specs/<component>.mjs`, and the waivers, `specs/waivers.json`.
 * A file or folder name starting with `_` is shared code, not a component.
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SPECS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'specs');

/** The app names, and the key of each one in a spec. */
export const LIBRARIES = {
	'hk-design': 'hk',
	'shadcn-svelte': 'shadcn-svelte',
	'shadcn-react': 'shadcn-react',
	mui: 'mui'
};

export async function loadSpecs(dir = SPECS) {
	const specs = new Map();
	for (const file of (await readdir(dir)).sort()) {
		if (!file.endsWith('.mjs') || file.startsWith('_')) continue;
		const { default: spec } = await import(pathToFileURL(path.join(dir, file)).href);
		specs.set(file.slice(0, -4), spec);
	}
	return specs;
}

export async function loadWaivers(dir = SPECS) {
	return JSON.parse(await readFile(path.join(dir, 'waivers.json'), 'utf8'));
}

/** The components a block imports from the kit's own folder: what a version must ship. */
export function kitImports(block) {
	return [...(block.imports ?? []).join('\n').matchAll(/components\/ui\/([a-z0-9-]+)/g)].map(
		(match) => match[1]
	);
}

/** Why a library has no page for a component, or null when it has one. */
export function notAvailable(spec, library) {
	const block = spec[LIBRARIES[library]];
	if (!block) return 'not written';
	return block.na ?? null;
}

/** The interaction of a component in one library: a block may declare its own over the shared one. */
export function interactionOf(spec, library) {
	return spec[LIBRARIES[library]]?.interaction ?? spec.interaction;
}
