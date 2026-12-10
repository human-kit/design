import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cliCommand } from './install.ts';
import type { Config } from './types.ts';

export const CONFIG_FILE = 'human-kit.json';
export const DEFAULT_REGISTRY = 'https://design.human-kit.com/r';

export const DEFAULT_CONFIG: Config = {
	$schema: 'https://design.human-kit.com/schema.json',
	registry: DEFAULT_REGISTRY,
	css: 'src/app.css',
	aliases: {
		lib: '$lib',
		ui: '$lib/components/ui'
	}
};

/** The aliases of a project that imports `src/lib` as `#lib` (SvelteKit 3, `sv create`). */
export const SUBPATH_ALIASES: Config['aliases'] = { lib: '#lib', ui: '#lib/components/ui' };

export async function readConfig(cwd: string): Promise<Config | null> {
	const path = join(cwd, CONFIG_FILE);
	if (!existsSync(path)) return null;
	const config = JSON.parse(await readFile(path, 'utf8')) as Config;
	validateConfig(config);
	return config;
}

export async function writeConfig(cwd: string, config: Config) {
	await writeFile(join(cwd, CONFIG_FILE), JSON.stringify(config, null, '\t') + '\n');
}

function validateConfig(config: Config) {
	for (const key of ['lib', 'ui'] as const) {
		const alias = config.aliases?.[key];
		if (typeof alias !== 'string' || !/^[$#]lib(\/|$)/.test(alias)) {
			throw new Error(
				`${CONFIG_FILE}: "aliases.${key}" must start with "$lib" or "#lib". Found: ${JSON.stringify(alias)}.`
			);
		}
	}
	if (config.aliases.lib[0] !== config.aliases.ui[0]) {
		throw new Error(`${CONFIG_FILE}: "aliases.lib" and "aliases.ui" must both use $lib or #lib.`);
	}
	if (typeof config.css !== 'string') throw new Error(`${CONFIG_FILE}: "css" is missing.`);
	if (config.font !== undefined && typeof config.font !== 'boolean') {
		throw new Error(`${CONFIG_FILE}: "font" must be true or false.`);
	}
	if (typeof config.registry !== 'string') {
		throw new Error(`${CONFIG_FILE}: "registry" is missing.`);
	}
}

/**
 * The folder that `#lib/*` points to in the `imports` of package.json, or null without one.
 * `sv create` writes `"#lib/*": "./src/lib/*"`.
 */
export function subpathLibDir(cwd: string): string | null {
	const path = join(cwd, 'package.json');
	if (!existsSync(path)) return null;
	const target = JSON.parse(readFileSync(path, 'utf8')).imports?.['#lib/*'];
	if (typeof target !== 'string' || !target.endsWith('/*')) return null;
	return target.slice(0, -2).replace(/^\.\//, '');
}

/** The major version of SvelteKit that the project has installed, or null. */
function kitMajor(cwd: string): number | null {
	const path = join(cwd, 'node_modules', '@sveltejs', 'kit', 'package.json');
	if (!existsSync(path)) return null;
	const major = Number.parseInt(JSON.parse(readFileSync(path, 'utf8')).version, 10);
	return Number.isNaN(major) ? null : major;
}

/**
 * A warning for a config that imports with `$lib` in a SvelteKit 3 project, which no longer has
 * that alias: every copied file would fail to resolve.
 */
export function libAliasWarning(cwd: string, config: Config): string | null {
	if (!config.aliases.lib.startsWith('$')) return null;
	const major = kitMajor(cwd);
	if (major === null || major < 3) return null;
	const fix = subpathLibDir(cwd)
		? `set "aliases" in ${CONFIG_FILE} to { "lib": "#lib", "ui": "#lib/components/ui" }`
		: `map "#lib/*" to "./src/lib/*" in the "imports" of package.json, then use "#lib" in ${CONFIG_FILE}`;
	return `SvelteKit ${major} has no $lib alias, so the copied files will not resolve: ${fix}. Then rewrite the files you have: ${cliCommand(cwd, 'add <name...> --overwrite')}.`;
}

/** `$lib/components/ui` ->`<cwd>/src/lib/components/ui`. `#lib` follows package.json. */
export function aliasToPath(cwd: string, alias: string) {
	const rest = alias.slice('$lib'.length);
	if (alias.startsWith('#')) {
		const dir = subpathLibDir(cwd);
		if (!dir) {
			throw new Error(
				`${CONFIG_FILE} uses "#lib", but package.json has no "imports": { "#lib/*": "./src/lib/*" }.`
			);
		}
		return join(cwd, dir, rest);
	}
	return join(cwd, 'src', 'lib', rest);
}

const CSS_CANDIDATES = ['src/app.css', 'src/routes/layout.css'];
const TAILWIND_IMPORT = /^@import\s+['"]tailwindcss['"]/m;

/**
 * The CSS file of the app that imports Tailwind: `src/routes/layout.css` from `sv create`,
 * `src/app.css` from older templates, or else the first CSS file under `src` that imports it.
 */
export function findCssFile(cwd: string): string | null {
	const known = CSS_CANDIDATES.filter((path) => existsSync(join(cwd, path)));
	const withTailwind = known.find((path) =>
		TAILWIND_IMPORT.test(readFileSync(join(cwd, path), 'utf8'))
	);
	if (withTailwind) return withTailwind;

	const src = join(cwd, 'src');
	if (existsSync(src)) {
		const found = readdirSync(src, { recursive: true, encoding: 'utf8' })
			.map((path) => path.replaceAll('\\', '/'))
			.filter((path) => path.endsWith('.css') && !path.endsWith('human-kit-theme.css'))
			.sort()
			.find((path) => TAILWIND_IMPORT.test(readFileSync(join(src, path), 'utf8')));
		if (found) return `src/${found}`;
	}
	return known[0] ?? null;
}
