/**
 * Builds the registry: one JSON file per item in `docs/static/r`, plus `index.json`.
 *
 * The files of an item and its dependencies are not written by hand. The script finds them:
 *   - `registry:ui` items are the folders in `src/ui`, with every file in the folder.
 *   - `registry:lib` items are the files in `src/lib`: the item `<name>` is `lib/<name>.ts`.
 *   - lib and ui items share one namespace, because the CLI fetches `<name>.json` for both.
 *   - an import of `@registry/lib/<name>` or `@registry/ui/<name>` is a registry dependency.
 *   - `registryDependencies` in `registry.json` adds the items that the part does not import but
 *     is used with, as its documented usage shows: a checkbox group holds checkboxes.
 *   - `dependencies` in `registry.json` adds the npm packages that the documented usage imports
 *     and the part does not: the icon in a toggle.
 *   - any other bare import (except `svelte`, which every item on `@human-kit/ui` declares) is an
 *     npm dependency. Its version range comes
 *     from `registry/package.json`, thus the CLI installs the version the docs are built with.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

type ItemType = 'registry:lib' | 'registry:style' | 'registry:ui';

type Manifest = {
	items: Record<
		string,
		{
			type: ItemType;
			title: string;
			description: string;
			registryDependencies?: string[];
			/** npm package names, without a version: the range comes from `package.json`. */
			dependencies?: string[];
			/** Installed by the components that use it: no page of its own. */
			internal?: boolean;
		}
	>;
};

export type RegistryFile = { path: string; type: ItemType; content: string };

export type RegistryItem = {
	name: string;
	type: ItemType;
	title: string;
	description: string;
	dependencies: string[];
	registryDependencies: string[];
	files: RegistryFile[];
	internal?: true;
};

const registryDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(registryDir, 'src');
const outDir = join(registryDir, '..', 'docs', 'static', 'r');

const STYLE_FILES: Record<string, string[]> = {
	theme: ['styles/theme.css'],
	font: ['styles/font.css']
};

const IMPORT_PATTERN = /(?:from\s+|import\s+|@import\s+)['"]([^'"]+)['"]/g;

function packageName(specifier: string) {
	const parts = specifier.split('/');
	return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

async function filesOf(name: string, type: ItemType) {
	if (type === 'registry:lib') return [`lib/${name}.ts`];
	if (type === 'registry:style') {
		const files = STYLE_FILES[name];
		if (!files) throw new Error(`No files are known for the style "${name}".`);
		return files;
	}
	const entries = await readdir(join(srcDir, 'ui', name));
	return entries.sort().map((entry) => `ui/${name}/${entry}`);
}

/** The name of the item of each type, as `registry.json` gives it. */
type Known = Record<ItemType, Set<string>>;

async function buildItem(
	name: string,
	meta: Manifest['items'][string],
	versions: Record<string, string>,
	known: Known
): Promise<RegistryItem> {
	const dependencies = new Set<string>();
	const registryDependencies = new Set<string>();
	const files: RegistryFile[] = [];

	for (const path of await filesOf(name, meta.type)) {
		const content = await readFile(join(srcDir, path), 'utf8');
		files.push({ path, type: meta.type, content });

		for (const [, specifier] of content.matchAll(IMPORT_PATTERN)) {
			if (specifier.startsWith('.')) continue;
			if (specifier.startsWith('@registry/lib/')) {
				const dependency = specifier.slice('@registry/lib/'.length);
				if (!known['registry:lib'].has(dependency)) {
					throw new Error(`${path} imports the unknown lib "${dependency}".`);
				}
				registryDependencies.add(dependency);
				continue;
			}
			if (specifier.startsWith('@registry/ui/')) {
				const dependency = specifier.slice('@registry/ui/'.length).split('/')[0];
				if (!known['registry:ui'].has(dependency)) {
					throw new Error(`${path} imports the unknown component "${dependency}".`);
				}
				registryDependencies.add(dependency);
				continue;
			}
			if (specifier.startsWith('@registry/')) {
				throw new Error(`${path} imports "${specifier}". Only lib/* and ui/* are allowed.`);
			}
			const pkg = packageName(specifier);
			if (pkg === 'svelte') continue;
			const range = versions[pkg];
			if (!range) {
				throw new Error(`${path} imports "${pkg}", which is not in registry/package.json.`);
			}
			dependencies.add(`${pkg}@${range}`);
		}
	}

	if ([...dependencies].some((spec) => spec.startsWith('@human-kit/ui@'))) {
		dependencies.add(`svelte@${versions.svelte}`);
	}

	for (const dependency of meta.registryDependencies ?? []) {
		const isKnown = Object.values(known).some((names) => names.has(dependency));
		if (!isKnown)
			throw new Error(`registry.json: "${name}" needs the unknown item "${dependency}".`);
		registryDependencies.add(dependency);
	}
	registryDependencies.delete(name);

	for (const pkg of meta.dependencies ?? []) {
		const range = versions[pkg];
		if (!range) {
			throw new Error(
				`registry.json: "${name}" needs "${pkg}", which is not in registry/package.json.`
			);
		}
		dependencies.add(`${pkg}@${range}`);
	}

	return {
		name,
		type: meta.type,
		title: meta.title,
		description: meta.description,
		dependencies: [...dependencies].sort(),
		registryDependencies: [...registryDependencies].sort(),
		files,
		...(meta.internal && { internal: true })
	};
}

export async function buildRegistry() {
	const manifest: Manifest = JSON.parse(await readFile(join(registryDir, 'registry.json'), 'utf8'));
	const pkg = JSON.parse(await readFile(join(registryDir, 'package.json'), 'utf8'));
	// Svelte is the project's own, but `add` warns when it is older than what the primitives need.
	const versions: Record<string, string> = {
		...pkg.dependencies,
		svelte: pkg.peerDependencies.svelte
	};
	const known: Known = {
		'registry:lib': new Set(),
		'registry:style': new Set(),
		'registry:ui': new Set()
	};
	for (const [name, item] of Object.entries(manifest.items)) known[item.type].add(name);

	// Every source file is an item of its own type. A lib file and a ui folder with the same
	// name would be one `<name>.json`, and one of the two would never reach a project.
	const uiFolders = await readdir(join(srcDir, 'ui'));
	const libNames = (await readdir(join(srcDir, 'lib'))).map((file) => file.replace(/\.ts$/, ''));
	const clashes = libNames.filter((name) => uiFolders.includes(name));
	if (clashes.length > 0) {
		throw new Error(`A lib file and a ui folder have the same name: ${clashes.join(', ')}.`);
	}
	const unlisted = [
		...uiFolders.filter((name) => !known['registry:ui'].has(name)).map((n) => `ui/${n}`),
		...libNames.filter((name) => !known['registry:lib'].has(name)).map((n) => `lib/${n}.ts`)
	];
	if (unlisted.length > 0) {
		throw new Error(`registry.json has no entry of the right type for: ${unlisted.join(', ')}.`);
	}
	const sourceless = [
		...[...known['registry:ui']].filter((name) => !uiFolders.includes(name)),
		...[...known['registry:lib']].filter((name) => !libNames.includes(name))
	];
	if (sourceless.length > 0) {
		throw new Error(`registry.json lists items with no source: ${sourceless.join(', ')}.`);
	}

	const items: RegistryItem[] = [];
	for (const [name, meta] of Object.entries(manifest.items)) {
		items.push(await buildItem(name, meta, versions, known));
	}
	return items;
}

async function main() {
	const items = await buildRegistry();

	await rm(outDir, { recursive: true, force: true });
	await mkdir(outDir, { recursive: true });

	for (const item of items) {
		await writeFile(join(outDir, `${item.name}.json`), JSON.stringify(item, null, '\t') + '\n');
	}

	const index = items.map(({ name, type, title, description, registryDependencies }) => ({
		name,
		type,
		title,
		description,
		registryDependencies
	}));
	await writeFile(join(outDir, 'index.json'), JSON.stringify(index, null, '\t') + '\n');

	console.log(`Wrote ${items.length} items to ${relative(process.cwd(), outDir) || '.'}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	await main();
}
