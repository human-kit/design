/**
 * Builds the hk design fixture app of one version of the kit, in a folder that is not committed:
 * `apps/hk-design/.versions/<side>/`. Two sides live next to each other and are measured in the
 * same run.
 *
 * A version is:
 *
 *   latest | <x.y.z>   a published `@human-kit/design`. The CLI of that version comes from npm.
 *                      The CLI does not carry the components: it downloads them from
 *                      design.human-kit.com, which only serves the newest ones. So the registry
 *                      is rebuilt from the release's git tag, `@human-kit/design@<x.y.z>`.
 *   git:<ref>          the registry and the CLI of a commit of this repo.
 *   worktree           the registry and the CLI of the working tree, uncommitted edits included.
 *
 * The npm packages the components need are pinned to the exact versions of that source's
 * `pnpm-lock.yaml` (what its docs were built with), unpacked into the app's own `node_modules`.
 * The toolchain (Svelte, SvelteKit, Vite, Tailwind) is the bench's, the same for every version,
 * and resolves from `apps/hk-design/node_modules`.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rename, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BENCH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(BENCH, '..');
export const VERSIONS = path.join(BENCH, 'apps', 'hk-design', '.versions');
const CACHE = path.join(VERSIONS, '.cache');
const PACKAGE = '@human-kit/design';
/** Imported only by CSS: a SvelteKit build fails with them in `dependencies`. */
const BUILD_TIME = new Set(['tw-animate-css']);

function run(command, args, { cwd, shell = false } = {}) {
	const result = spawnSync(command, args, {
		cwd,
		shell,
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024
	});
	if (result.status !== 0) {
		throw new Error(
			`${command} ${args.join(' ')} failed in ${cwd ?? process.cwd()}:\n${result.stderr || result.stdout || result.error}`
		);
	}
	return result.stdout;
}

/** npm is a .cmd file on Windows, so it needs a shell; the arguments are names and versions. */
const npm = (args, cwd) =>
	process.platform === 'win32'
		? run(`npm ${args.join(' ')}`, [], { cwd, shell: true })
		: run('npm', args.map((arg) => arg.replaceAll('"', '')), { cwd });

/** Downloads a package once and unpacks it into `into`. */
async function unpack(name, version, into) {
	const file = `${name.replace('@', '').replace('/', '-')}-${version}.tgz`;
	await mkdir(CACHE, { recursive: true });
	if (!existsSync(path.join(CACHE, file))) {
		npm(['pack', `${name}@${version}`, '--silent'], CACHE);
	}
	const staging = `${into}.unpack`;
	await rm(staging, { recursive: true, force: true });
	await mkdir(staging, { recursive: true });
	// Relative paths: a GNU tar on Windows reads `C:` as a host name.
	run('tar', ['-xzf', path.relative(staging, path.join(CACHE, file)).replaceAll('\\', '/')], {
		cwd: staging
	});
	await rm(into, { recursive: true, force: true });
	await mkdir(path.dirname(into), { recursive: true });
	await rename(path.join(staging, 'package'), into);
	await rm(staging, { recursive: true, force: true });
}

/** `--version` values to what they name. */
export function resolveVersion(spec) {
	if (spec === 'worktree') return { kind: 'worktree', label: 'worktree' };
	if (spec.startsWith('git:')) {
		const ref = spec.slice(4);
		const commit = run('git', ['rev-parse', `${ref}^{commit}`], { cwd: REPO }).trim();
		return { kind: 'git', label: `git:${commit.slice(0, 9)}`, ref: commit };
	}
	const version = spec === 'latest' ? npm(['view', PACKAGE, 'version']).trim() : spec;
	if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) throw new Error(`Unknown version: ${spec}`);
	const tag = `${PACKAGE}@${version}`;
	const has = () =>
		spawnSync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`], { cwd: REPO })
			.status === 0;
	if (!has()) {
		spawnSync('git', ['fetch', '--quiet', 'origin', `refs/tags/${tag}:refs/tags/${tag}`], {
			cwd: REPO
		});
	}
	if (!has()) {
		throw new Error(
			`No git tag ${tag}: the components of ${version} cannot be rebuilt (the published CLI only downloads the newest ones).`
		);
	}
	return { kind: 'npm', label: version, version, ref: `refs/tags/${tag}` };
}

/** The registry, the lockfile and, for a git ref, the CLI source of a version. */
async function fetchSource(version, into) {
	await rm(into, { recursive: true, force: true });
	await mkdir(into, { recursive: true });
	if (version.kind === 'worktree') {
		for (const entry of ['src', 'scripts', 'registry.json', 'package.json']) {
			await cp(path.join(REPO, 'registry', entry), path.join(into, 'registry', entry), {
				recursive: true
			});
		}
		await cp(path.join(REPO, 'pnpm-lock.yaml'), path.join(into, 'pnpm-lock.yaml'));
		return;
	}
	const archive = path.join(into, 'source.tar');
	run(
		'git',
		['archive', '--format=tar', '-o', archive, version.ref, 'registry', 'packages/cli', 'pnpm-lock.yaml'],
		{ cwd: REPO }
	);
	run('tar', ['-xf', 'source.tar'], { cwd: into });
	await rm(archive);
}

/** The exact versions the `registry` workspace resolved to in a pnpm lockfile. */
export function lockedVersions(lockfile) {
	const lines = lockfile.split(/\r?\n/);
	const start = lines.indexOf('  registry:');
	if (start < 0) throw new Error('pnpm-lock.yaml has no "registry" importer.');
	const versions = {};
	let name = null;
	for (const line of lines.slice(start + 1)) {
		if (/^ {0,2}\S/.test(line)) break;
		const entry = line.match(/^ {6}'?([^':]+)'?:$/);
		if (entry) name = entry[1];
		const resolved = line.match(/^ {8}version: ([^\s(]+)/);
		if (resolved && name) versions[name] = resolved[1];
	}
	return versions;
}

/**
 * A `node_modules` holding each dependency, and what it depends on in turn. Versions with the
 * same pins share one, linked into their app: unpacking the icons alone takes a minute on some
 * disks.
 */
async function dependencySet(dependencies) {
	const key = createHash('sha1')
		.update(Object.entries(dependencies).map((entry) => entry.join('@')).sort().join(','))
		.digest('hex')
		.slice(0, 12);
	const root = path.join(CACHE, 'sets', key);
	const modules = path.join(root, 'node_modules');
	const record = path.join(root, 'installed.json');
	if (existsSync(record)) return { modules, installed: JSON.parse(await readFile(record, 'utf8')) };

	await rm(root, { recursive: true, force: true });
	const installed = {};
	const queue = Object.entries(dependencies);
	while (queue.length) {
		const [name, version] = queue.shift();
		if (installed[name]) continue;
		const into = path.join(modules, name);
		await unpack(name, version, into);
		installed[name] = version;
		const manifest = JSON.parse(await readFile(path.join(into, 'package.json'), 'utf8'));
		for (const [child, range] of Object.entries(manifest.dependencies ?? {})) {
			if (installed[child]) continue;
			// The kit's dependencies have none of their own today; a new one takes its newest match.
			const found = JSON.parse(npm(['view', `"${child}@${range}"`, 'version', '--json']));
			queue.push([child, Array.isArray(found) ? found.at(-1) : found]);
		}
	}
	await writeFile(record, JSON.stringify(installed));
	return { modules, installed };
}

const VITE_CONFIG = `// Generated by the bench. Do not edit.
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	build: { sourcemap: 'hidden' },
	logLevel: 'warn',
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ precompress: false }),
			// Old releases of the CLI import with $lib, which SvelteKit 3 no longer defines.
			alias: { $lib: 'src/lib' },
			// The default is the build time, which changes the bytes of every build.
			version: { name: 'bench' }
		})
	]
});
`;

async function scaffold(app) {
	const template = path.join(BENCH, 'apps', 'hk-design');
	for (const file of ['tsconfig.json', 'src/app.html', 'src/app.d.ts', 'static']) {
		await cp(path.join(template, file), path.join(app, file), { recursive: true });
	}
	await mkdir(path.join(app, 'src/routes'), { recursive: true });
	await mkdir(path.join(app, 'src/lib'), { recursive: true });
	await writeFile(path.join(app, 'src/lib/index.ts'), 'export {};\n');
	await writeFile(path.join(app, 'src/routes/layout.css'), "@import 'tailwindcss';\n");
	await writeFile(path.join(app, 'vite.config.ts'), VITE_CONFIG);
	// A repository root of its own, as far as Tailwind is concerned: the folder is gitignored, and
	// Tailwind's scanner skips what a .gitignore of the repo around it excludes.
	await mkdir(path.join(app, '.git'), { recursive: true });
}

/**
 * Writes the app of `spec` into `.versions/<side>/`, without pages: the generator adds them.
 * Returns the folder and what went into it.
 */
export async function materialize(spec, side) {
	const version = resolveVersion(spec);
	const root = path.join(VERSIONS, side);
	const app = path.join(root, 'app');
	const source = path.join(root, 'source');
	// Removes the link to the dependencies, not what it points to.
	await rm(app, { recursive: true, force: true });
	await fetchSource(version, source);

	run(process.execPath, [path.join(source, 'registry/scripts/build.ts')], { cwd: source });
	const registry = path.join(source, 'docs/static/r');
	const index = JSON.parse(await readFile(path.join(registry, 'index.json'), 'utf8'));
	const components = index.filter((item) => item.type === 'registry:ui').map((item) => item.name);

	const locked = lockedVersions(await readFile(path.join(source, 'pnpm-lock.yaml'), 'utf8'));
	const dependencies = {};
	const devDependencies = {};
	for (const item of index) {
		const built = JSON.parse(await readFile(path.join(registry, `${item.name}.json`), 'utf8'));
		for (const dependency of built.dependencies) {
			const name = dependency.slice(0, dependency.lastIndexOf('@'));
			// Svelte is the toolchain's.
			if (name === 'svelte') continue;
			if (!locked[name]) throw new Error(`The lockfile of ${version.label} does not pin ${name}.`);
			(BUILD_TIME.has(name) ? devDependencies : dependencies)[name] = locked[name];
		}
	}

	await scaffold(app);
	const manifest = {
		name: `hk-design-${side}`,
		private: true,
		type: 'module',
		imports: { '#lib': './src/lib/index.js', '#lib/*': './src/lib/*' },
		dependencies,
		devDependencies
	};
	await writeFile(path.join(app, 'package.json'), `${JSON.stringify(manifest, null, '\t')}\n`);

	let cli;
	if (version.kind === 'npm') {
		const into = path.join(root, 'cli');
		await unpack(PACKAGE, version.version, into);
		cli = path.join(into, 'dist/bin.js');
	} else {
		const from = version.kind === 'git' ? source : REPO;
		cli = path.join(from, 'packages/cli/src/bin.ts');
	}
	const common = ['--registry', registry, '--no-install'];
	run(process.execPath, [cli, 'init', '--css', 'src/routes/layout.css', ...common], { cwd: app });
	run(process.execPath, [cli, 'add', ...components, ...common], { cwd: app });

	const set = await dependencySet({ ...dependencies, ...devDependencies });
	// A junction on Windows, which needs no rights; a plain directory link elsewhere.
	await symlink(set.modules, path.join(app, 'node_modules'), 'junction');
	const packages = set.installed;

	return {
		side,
		requested: spec,
		version: version.label,
		kind: version.kind,
		dir: app,
		components,
		packages
	};
}

/** The versions of the toolchain every app is built with. */
export async function toolchain() {
	const out = {};
	for (const name of [
		'svelte',
		'@sveltejs/kit',
		'@sveltejs/adapter-node',
		'@sveltejs/vite-plugin-svelte',
		'vite',
		'tailwindcss',
		'@tailwindcss/vite'
	]) {
		const manifest = path.join(BENCH, 'apps/hk-design/node_modules', name, 'package.json');
		out[name] = JSON.parse(await readFile(manifest, 'utf8')).version;
	}
	return out;
}
