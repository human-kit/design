import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

type PackageManager = 'pnpm' | 'yarn' | 'bun' | 'npm';

const LOCKFILES: [string, PackageManager][] = [
	['pnpm-lock.yaml', 'pnpm'],
	['yarn.lock', 'yarn'],
	['bun.lock', 'bun'],
	['bun.lockb', 'bun'],
	['package-lock.json', 'npm']
];

export function detectPackageManager(cwd: string): PackageManager {
	for (const [file, manager] of LOCKFILES) {
		if (existsSync(join(cwd, file))) return manager;
	}
	const agent = process.env.npm_config_user_agent ?? '';
	for (const manager of ['pnpm', 'yarn', 'bun'] as const) {
		if (agent.startsWith(manager)) return manager;
	}
	return 'npm';
}

/**
 * How the user runs this CLI, to print a command they can paste: the runner that started it
 * (`npm_config_user_agent`, set by npx, pnpm dlx, yarn dlx and bunx), else the project's package
 * manager. Yarn 1 has no `dlx`: it gets npx.
 */
export function runnerOf(cwd: string, agent = process.env.npm_config_user_agent ?? '') {
	const match = /^(pnpm|yarn|bun|npm)\/(\d+)/.exec(agent);
	const manager = match ? (match[1] as PackageManager) : detectPackageManager(cwd);
	if (manager === 'pnpm') return 'pnpm dlx';
	if (manager === 'bun') return 'bunx';
	if (manager === 'yarn' && (!match || Number(match[2]) >= 2)) return 'yarn dlx';
	return 'npx';
}

/** A command of this CLI as the user runs it: `pnpm dlx @human-kit/design add button`. */
export function cliCommand(cwd: string, args: string) {
	return `${runnerOf(cwd)} @human-kit/design ${args}`;
}

function nameOf(spec: string) {
	const at = spec.lastIndexOf('@');
	return at > 0 ? spec.slice(0, at) : spec;
}

/** Returns the dependencies that are not in the package.json of the project. */
export async function missingDependencies(cwd: string, specs: string[]) {
	const unique = [...new Set(specs)];
	const path = join(cwd, 'package.json');
	if (!existsSync(path)) return unique;
	const pkg = JSON.parse(await readFile(path, 'utf8'));
	const present = new Set([
		...Object.keys(pkg.dependencies ?? {}),
		...Object.keys(pkg.devDependencies ?? {}),
		...Object.keys(pkg.peerDependencies ?? {})
	]);
	return unique.filter((spec) => !present.has(nameOf(spec)));
}

function parseVersion(text: string) {
	const match = /(\d+)\.(\d+)\.(\d+)/.exec(text);
	return match ? match.slice(1, 4).map(Number) : null;
}

/**
 * The dependencies the project has, but in a version older than the lowest one the registry asks
 * for: `add` installs only the missing ones, thus an old lock keeps an old version. A part built
 * against a fix (`@human-kit/ui@^1.11.3`) then runs without it. Each is `name installed range`.
 */
export async function outdatedDependencies(cwd: string, specs: string[]) {
	const outdated: { name: string; installed: string; range: string }[] = [];
	for (const spec of new Set(specs)) {
		const name = nameOf(spec);
		const range = spec.slice(name.length + 1);
		const wanted = parseVersion(range);
		const path = join(cwd, 'node_modules', ...name.split('/'), 'package.json');
		if (!wanted || !existsSync(path)) continue;
		const installed: string = JSON.parse(await readFile(path, 'utf8')).version ?? '';
		const have = parseVersion(installed);
		if (!have) continue;
		const older = have.findIndex((part, index) => part !== wanted[index]);
		if (older !== -1 && have[older] < wanted[older]) outdated.push({ name, installed, range });
	}
	return outdated;
}

const CSS_IMPORT = /@import\s+(?:url\()?['"]([^'"]+)['"]/g;
const JS_IMPORT = /(?:from\s+|import\s*\(?\s*)['"]([^'"]+)['"]/g;

function packageOf(specifier: string) {
	const parts = specifier.split('/');
	return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * The packages that the items only `@import` from CSS: the theme's animations, the fonts. The
 * bundler reads them at build time and nothing imports them at run time, thus they are dev
 * dependencies. In `dependencies` they also break a SvelteKit build: its server build resolves
 * every runtime dependency as JavaScript, and `tw-animate-css` exports nothing but a stylesheet.
 * A package that any script imports, or that an item lists without importing it (an icon of the
 * documented usage), stays a runtime dependency.
 */
export function buildTimeDependencies(items: { files: { path: string; content: string }[] }[]) {
	const fromCss = new Set<string>();
	const fromScript = new Set<string>();
	for (const item of items) {
		for (const file of item.files) {
			const css = file.path.endsWith('.css');
			for (const [, specifier] of file.content.matchAll(css ? CSS_IMPORT : JS_IMPORT)) {
				if (specifier.startsWith('.') || specifier.includes(':')) continue;
				(css ? fromCss : fromScript).add(packageOf(specifier));
			}
		}
	}
	return new Set([...fromCss].filter((name) => !fromScript.has(name)));
}

/** Splits `name@range` specs into the runtime and the build-time ones. */
export function splitDependencies(specs: string[], buildTime: Set<string>) {
	const runtime: string[] = [];
	const dev: string[] = [];
	for (const spec of specs) (buildTime.has(nameOf(spec)) ? dev : runtime).push(spec);
	return { runtime, dev };
}

/**
 * The build-time packages the project has in `dependencies`: an install by 0.4.2 or older put
 * `tw-animate-css` there, which breaks the build of a SvelteKit app.
 */
export async function misplacedDependencies(cwd: string, buildTime: Set<string>) {
	const path = join(cwd, 'package.json');
	if (!existsSync(path)) return [];
	const pkg = JSON.parse(await readFile(path, 'utf8'));
	return Object.keys(pkg.dependencies ?? {}).filter((name) => buildTime.has(name));
}

/** The flag that saves a package as a dev dependency, in each package manager's spelling. */
const DEV_FLAG: Record<PackageManager, string> = {
	npm: '--save-dev',
	pnpm: '--save-dev',
	yarn: '--dev',
	bun: '--dev'
};

export function installCommand(manager: PackageManager, specs: string[], { dev = false } = {}) {
	const verb = manager === 'npm' ? 'install' : 'add';
	return [manager, verb, ...(dev ? [DEV_FLAG[manager]] : []), ...specs];
}

export function install(cwd: string, specs: string[], options: { dev?: boolean } = {}) {
	const [command, ...args] = installCommand(detectPackageManager(cwd), specs, options);
	const spawnOptions = { cwd, stdio: 'inherit' } as const;
	// Without a shell, an argument is never read as a command. Windows needs one, to find `pnpm.cmd`
	// and `npm.cmd`. There the specs are quoted, thus a `^` or a `>` stays a part of the argument, and
	// `validateItem` refuses a quote or a `%` in a spec. One string, because Node 24+ deprecates an
	// args array together with `shell: true` (DEP0190).
	const result =
		process.platform === 'win32'
			? spawnSync(
					[command, ...args.map((arg) => (arg.startsWith('-') ? arg : `"${arg}"`))].join(' '),
					{ ...spawnOptions, shell: true }
				)
			: spawnSync(command, args, spawnOptions);
	if (result.status !== 0) {
		throw new Error(`${command} ${args.join(' ')} failed.`);
	}
}
