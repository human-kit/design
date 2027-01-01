import { existsSync, statSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildRegistry, type RegistryItem } from '../../../registry/scripts/build.ts';
import { addStyleImport, addThemeImport, removeStyleImport } from '../src/css.ts';
import { run } from '../src/index.ts';
import { buildTimeDependencies, installCommand, runnerOf } from '../src/install.ts';
import { validateItem } from '../src/registry.ts';
import type { Logger } from '../src/types.ts';

let registryDir: string;
let items: RegistryItem[];
let cwd: string;
let logs: string[];

const logger: Logger = {
	info: (message) => logs.push(message),
	warn: (message) => logs.push(`warning: ${message}`)
};

const read = (path: string) => readFile(join(cwd, path), 'utf8');

/** `@scope/pkg/sub/path` or `@scope/pkg@^1.0.0` -> `@scope/pkg`. */
function packageOf(spec: string) {
	const parts = spec.split('/');
	const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
	return name.replace(/(?<=.)@.*$/, '');
}

beforeAll(async () => {
	registryDir = await mkdtemp(join(tmpdir(), 'hk-registry-'));
	items = await buildRegistry();
	for (const item of items) {
		await writeFile(join(registryDir, `${item.name}.json`), JSON.stringify(item));
	}
});

beforeEach(async () => {
	logs = [];
	cwd = await mkdtemp(join(tmpdir(), 'hk-project-'));
	await mkdir(join(cwd, 'src'));
	await writeFile(join(cwd, 'src/app.css'), "@import 'tailwindcss';\n");
	await writeFile(
		join(cwd, 'package.json'),
		JSON.stringify({ name: 'app', devDependencies: { tailwindcss: '^4.1.0' } })
	);
});

afterEach(async () => {
	await rm(cwd, { recursive: true, force: true });
});

const init = () => run(['init', '--registry', registryDir, '--no-install'], cwd, logger);
const initWith = (...flags: string[]) =>
	run(['init', '--registry', registryDir, '--no-install', ...flags], cwd, logger);

/** The app's CSS after init, with and without the font. */
const THEME_ONLY = "@import 'tailwindcss';\n@import './human-kit-theme.css';\n";
const WITH_FONT = `${THEME_ONLY}@import './human-kit-font.css';\n`;
const add = (...args: string[]) => run(['add', ...args, '--no-install'], cwd, logger);

describe('init', () => {
	it('writes the config, the utils and the theme', async () => {
		await init();

		const config = JSON.parse(await read('human-kit.json'));
		expect(config.aliases).toEqual({ lib: '$lib', ui: '$lib/components/ui' });
		expect(await read('src/lib/utils.ts')).toContain('export function cn(');

		// The theme has a file of its own; the app's CSS gets one line.
		const theme = await read('src/human-kit-theme.css');
		expect(theme).toContain('--primary:');
		expect(theme).toContain('@custom-variant dark');
		expect(await read('src/app.css')).toBe(WITH_FONT);
		expect(logs).toContain(
			"edited   src/app.css: added @import './human-kit-theme.css'; after @import 'tailwindcss'"
		);

		// The faces have a file of their own too, thus a site can leave them out.
		expect(theme).not.toContain('@fontsource-variable');
		expect(await read('src/human-kit-font.css')).toContain("@import '@fontsource-variable/geist';");
		expect(config.font).toBe(true);
	});

	it('leaves the font out with --no-font, and keeps it out on the next run', async () => {
		await initWith('--no-font');
		expect(JSON.parse(await read('human-kit.json')).font).toBe(false);
		expect(await read('src/app.css')).toBe(THEME_ONLY);
		expect(existsSync(join(cwd, 'src/human-kit-font.css'))).toBe(false);
		const line =
			logs.find((message) => message.startsWith('Install the build-time dependencies:')) ?? '';
		expect(line).toContain('tw-animate-css');
		expect(line).not.toContain('@fontsource-variable');

		logs = [];
		await init();
		expect(existsSync(join(cwd, 'src/human-kit-font.css'))).toBe(false);
		expect(logs.some((message) => /^(edited|wrote|removed) /.test(message))).toBe(false);
	});

	it('takes the font out of a project that has it, and puts it back with --font', async () => {
		await init();
		const pkg = JSON.parse(await read('package.json'));
		pkg.dependencies = { '@fontsource-variable/geist': '^5.3.0' };
		await writeFile(join(cwd, 'package.json'), JSON.stringify(pkg));

		logs = [];
		await initWith('--no-font');
		expect(JSON.parse(await read('human-kit.json')).font).toBe(false);
		expect(await read('src/app.css')).toBe(THEME_ONLY);
		expect(existsSync(join(cwd, 'src/human-kit-font.css'))).toBe(false);
		expect(logs).toContain("edited   src/app.css: removed @import './human-kit-font.css';");
		expect(logs).toContain('removed  src/human-kit-font.css');
		expect(logs.some((message) => message.endsWith(' @fontsource-variable/geist'))).toBe(true);

		await initWith('--font');
		expect(JSON.parse(await read('human-kit.json')).font).toBe(true);
		expect(await read('src/app.css')).toBe(WITH_FONT);
	});

	for (const flag of [[], ['--no-font']]) {
		it(`moves the font out of a theme written by 0.2.0 ${flag.join(' ')}`.trim(), async () => {
			// The layout 0.2.0 left: the theme imported the faces, and the app's CSS the theme.
			const theme = items.find((item) => item.name === 'theme')!.files[0].content;
			const legacy = theme.replace(
				"@import 'tw-animate-css';\n",
				"@import 'tw-animate-css';\n@import '@fontsource-variable/geist';\n@import '@fontsource-variable/geist-mono';\n"
			);
			expect(legacy).not.toBe(theme);
			await writeFile(join(cwd, 'src/human-kit-theme.css'), legacy);
			await writeFile(join(cwd, 'src/app.css'), THEME_ONLY);
			await writeFile(
				join(cwd, 'human-kit.json'),
				JSON.stringify({
					registry: registryDir,
					css: 'src/app.css',
					aliases: { lib: '$lib', ui: '$lib/components/ui' }
				})
			);

			await initWith(...flag);
			expect(await read('src/human-kit-theme.css')).toBe(theme);
			expect(await read('src/app.css')).toBe(flag.length ? THEME_ONLY : WITH_FONT);
			expect(existsSync(join(cwd, 'src/human-kit-font.css'))).toBe(!flag.length);
			expect(logs.some((message) => message.startsWith('warning: skipped'))).toBe(false);

			logs = [];
			await init();
			expect(logs.some((message) => /^(edited|wrote|removed) /.test(message))).toBe(false);
		});
	}

	it('changes nothing when it runs a second time', async () => {
		await init();
		const css = await read('src/app.css');
		const theme = await read('src/human-kit-theme.css');
		logs = [];
		await init();
		expect(await read('src/app.css')).toBe(css);
		expect(await read('src/human-kit-theme.css')).toBe(theme);
		expect(logs.some((line) => line.startsWith('edited') || line.startsWith('wrote  '))).toBe(
			false
		);
	});

	it("keeps the user's own lines in their order", async () => {
		const own = [
			"@import 'tailwindcss';",
			"@import '@fontsource/inter';",
			"@plugin '@tailwindcss/typography';",
			'',
			'body { color: red; }',
			''
		].join('\n');
		await writeFile(join(cwd, 'src/app.css'), own);
		await init();
		expect(await read('src/app.css')).toBe(
			[
				"@import 'tailwindcss';",
				"@import './human-kit-theme.css';",
				"@import './human-kit-font.css';",
				"@import '@fontsource/inter';",
				"@plugin '@tailwindcss/typography';",
				'',
				'body { color: red; }',
				''
			].join('\n')
		);
	});

	it('replaces the theme block of an older version, and says so', async () => {
		const legacy = [
			"@import 'tailwindcss';",
			"@import 'tw-animate-css';",
			'',
			'body { margin: 0; }',
			'',
			'/* human-kit:theme:start */',
			':root { --primary: red; }',
			'/* human-kit:theme:end */',
			''
		].join('\n');
		await writeFile(join(cwd, 'src/app.css'), legacy);
		await init();
		const css = await read('src/app.css');
		expect(css).not.toContain('human-kit:theme');
		expect(css).toContain('body { margin: 0; }');
		expect(css.startsWith("@import 'tailwindcss';\n@import './human-kit-theme.css';\n")).toBe(true);
		expect(logs.some((line) => line.includes('removed the theme block'))).toBe(true);
		expect(logs.some((line) => line.includes("left @import 'tw-animate-css';"))).toBe(true);
	});

	it('stops when the CSS file does not exist', async () => {
		await expect(
			run(['init', '--css', 'src/missing.css', '--registry', registryDir], cwd, logger)
		).rejects.toThrow('src/missing.css does not exist');
	});
});

describe('add', () => {
	it('copies a component with its registry dependencies and rewrites the imports', async () => {
		await init();
		await add('dialog');

		const content = await read('src/lib/components/ui/dialog/dialog-content.svelte');
		expect(content).toContain("from '$lib/utils'");
		expect(content).not.toContain('@registry/');
		expect(existsSync(join(cwd, 'src/lib/components/ui/dialog/index.ts'))).toBe(true);
	});

	it('copies Morph with its engine and needs no UI primitive packages', async () => {
		await init();
		logs = [];
		await add('morph');

		const wrapper = await read('src/lib/components/ui/morph/morph.svelte');
		expect(wrapper).toContain("from '$lib/utils'");
		expect(wrapper).not.toContain('@registry/');
		expect(existsSync(join(cwd, 'src/lib/components/ui/morph/morph.ts'))).toBe(true);
		expect(existsSync(join(cwd, 'src/lib/components/ui/morph/index.ts'))).toBe(true);
		const line = logs.find((message) => message.startsWith('Install the dependencies:')) ?? '';
		expect(line).not.toMatch(/@human-kit\/ui/);
		expect(line).not.toMatch(/@lucide\/svelte/);
	});

	it('says what replaced a component the kit removed', async () => {
		await init();
		await expect(add('nav-list')).rejects.toThrow(/removed from the kit.*Sidebar\.Item/s);

		await mkdir(join(cwd, 'src/lib/components/ui/nav-list'), { recursive: true });
		await add('sidebar');
		expect(logs.some((line) => line.startsWith('warning: "nav-list" was removed'))).toBe(true);
	});

	it('shows the missing npm packages with their version range', async () => {
		await init();
		logs = [];
		await add('select');

		const line = logs.find((message) => message.startsWith('Install the dependencies:'));
		expect(line).toMatch(/@human-kit\/ui@\^\d/);
		expect(line).toMatch(/@lucide\/svelte@/);
		expect(line).not.toMatch(/tailwindcss@/);
	});

	it('copies the Composer with Mention, with no editor package beside @human-kit/ui', async () => {
		await init();
		logs = [];
		await add('composer');

		// Its sub-entries (`/composer`, `/composer/html`) are the one package, kept as written.
		const prose = await read('src/lib/components/ui/composer/composer-prose.svelte');
		expect(prose).toContain("from '@human-kit/ui/composer/html'");
		expect(prose).not.toContain('@registry/');
		expect(existsSync(join(cwd, 'src/lib/components/ui/mention/index.ts'))).toBe(true);
		const line = logs.find((message) => message.startsWith('Install the dependencies:')) ?? '';
		expect(line).toMatch(/@human-kit\/ui@\^\d/);
		expect(line).not.toMatch(/prosemirror/);
		const item = items.find(({ name }) => name === 'composer')!;
		expect(item.registryDependencies).toEqual(expect.arrayContaining(['mention', 'theme']));
		expect(item.dependencies.map(packageOf).sort()).toEqual([
			'@human-kit/ui',
			'@lucide/svelte',
			'svelte'
		]);
	});

	it('installs the packages only the CSS imports as dev dependencies', async () => {
		// The lockfile picks npm: without one, the runner of the tests (pnpm in CI) would.
		await writeFile(join(cwd, 'package-lock.json'), '{}');
		await init();
		const runtime = logs.find((message) => message.startsWith('Install the dependencies:')) ?? '';
		const dev =
			logs.find((message) => message.startsWith('Install the build-time dependencies:')) ?? '';
		// A SvelteKit server build resolves every runtime dependency as JavaScript, and
		// tw-animate-css exports only a stylesheet: in dependencies, `vite build` fails.
		expect(dev).toMatch(/^Install the build-time dependencies: npm install --save-dev /);
		expect(dev).toMatch(/tw-animate-css@\^\d/);
		expect(dev).toMatch(/@fontsource-variable\/geist@/);
		expect(dev).toMatch(/@fontsource-variable\/geist-mono@/);
		expect(runtime).toMatch(/clsx@/);
		expect(runtime).not.toContain('tw-animate-css');
		expect(runtime).not.toContain('@fontsource-variable');
	});

	it('marks every package that only a stylesheet imports as build-time, and no other', () => {
		const buildTime = buildTimeDependencies(items);
		expect([...buildTime].sort()).toEqual([
			'@fontsource-variable/geist',
			'@fontsource-variable/geist-mono',
			'tw-animate-css'
		]);
	});

	it.each([
		['npm', ['npm', 'install', '--save-dev', 'a@^1.0.0']],
		['pnpm', ['pnpm', 'add', '--save-dev', 'a@^1.0.0']],
		['yarn', ['yarn', 'add', '--dev', 'a@^1.0.0']],
		['bun', ['bun', 'add', '--dev', 'a@^1.0.0']]
	] as const)('saves a dev dependency with the flag of %s', (manager, command) => {
		expect(installCommand(manager, ['a@^1.0.0'], { dev: true })).toEqual(command);
		expect(installCommand(manager, ['a@^1.0.0'])).toEqual(
			command.filter((arg) => !arg.startsWith('--'))
		);
	});

	it("uses the dev flag of the project's package manager", async () => {
		await writeFile(join(cwd, 'pnpm-lock.yaml'), '');
		await init();
		const dev =
			logs.find((message) => message.startsWith('Install the build-time dependencies:')) ?? '';
		expect(dev).toMatch(/^Install the build-time dependencies: pnpm add --save-dev /);
	});

	it('says how to move tw-animate-css out of the dependencies an older version put it in', async () => {
		await writeFile(
			join(cwd, 'package.json'),
			JSON.stringify({
				name: 'app',
				dependencies: { 'tw-animate-css': '^1.4.0' },
				devDependencies: { tailwindcss: '^4.1.0' }
			})
		);
		await writeFile(join(cwd, 'package-lock.json'), '{}');
		await init();
		const warning = logs.find((line) => line.includes('only imported by CSS')) ?? '';
		expect(warning).toMatch(
			/^warning: tw-animate-css is only imported by CSS: move it to devDependencies/
		);
		expect(warning).toMatch(
			/npm uninstall tw-animate-css && npm install --save-dev tw-animate-css@\^\d/
		);
	});

	it('warns when an installed package is older than the registry asks for', async () => {
		await init();
		const ui = join(cwd, 'node_modules/@human-kit/ui');
		await mkdir(ui, { recursive: true });
		await writeFile(
			join(ui, 'package.json'),
			JSON.stringify({ name: '@human-kit/ui', version: '1.0.0' })
		);
		logs = [];
		await add('select');
		const range = items
			.find((item) => item.name === 'select')
			?.dependencies.find((spec) => spec.startsWith('@human-kit/ui@'))
			?.slice('@human-kit/ui@'.length);
		const warning = logs.find((line) => line.includes('is older than')) ?? '';
		expect(warning).toContain(
			`warning: @human-kit/ui 1.0.0 is older than the ${range} the components are built for.`
		);
		expect(warning.endsWith(` @human-kit/ui@${range}`)).toBe(true);

		await writeFile(
			join(ui, 'package.json'),
			JSON.stringify({ name: '@human-kit/ui', version: '99.0.0' })
		);
		logs = [];
		await add('select');
		expect(logs.some((line) => line.includes('is older than'))).toBe(false);
	});

	it('keeps a file with local changes unless --overwrite is given', async () => {
		await init();
		await add('button');
		const path = 'src/lib/components/ui/button/button.svelte';
		await writeFile(join(cwd, path), '<!-- mine -->');

		await add('button');
		expect(await read(path)).toBe('<!-- mine -->');
		expect(logs.some((message) => message.includes(`skipped  ${path}`))).toBe(true);

		await add('button', '--overwrite');
		expect(await read(path)).toContain('buttonVariants');
	});

	it('follows custom aliases', async () => {
		await init();
		const config = JSON.parse(await read('human-kit.json'));
		config.aliases = { lib: '$lib/design', ui: '$lib/design/ui' };
		await writeFile(join(cwd, 'human-kit.json'), JSON.stringify(config));

		await add('dialog');
		const content = await read('src/lib/design/ui/dialog/dialog-title.svelte');
		expect(content).toContain("from '$lib/design/utils'");
		expect(await read('src/lib/design/utils.ts')).toContain('twMerge');
	});

	it('stops on an unknown item', async () => {
		await init();
		await expect(add('nope')).rejects.toThrow('The registry has no item "nope"');
	});

	it('stops when the config does not exist', async () => {
		await expect(add('button')).rejects.toThrow('human-kit.json does not exist');
	});
});

describe('local edits', () => {
	const FLOATING = 'src/lib/floating.ts';
	const MENU = 'src/lib/components/ui/menu/menu-content.svelte';
	let upstreamDirs: string[] = [];

	/** A copy of the registry where the first file of each named item has a line appended. */
	async function upstream(...names: string[]) {
		const dir = await mkdtemp(join(tmpdir(), 'hk-upstream-'));
		upstreamDirs.push(dir);
		for (const item of items) {
			const copy = structuredClone(item);
			if (names.includes(item.name)) copy.files[0].content += '\n// upstream change\n';
			await writeFile(join(dir, `${item.name}.json`), JSON.stringify(copy));
		}
		return dir;
	}
	const lockOf = async () => JSON.parse(await read('human-kit-lock.json')).files;

	beforeEach(async () => {
		await init();
		await add('menu');
		logs = [];
	});
	afterEach(async () => {
		for (const dir of upstreamDirs) await rm(dir, { recursive: true, force: true });
		upstreamDirs = [];
	});

	it('records a hash of every file it writes', async () => {
		const lock = await lockOf();
		expect(lock[FLOATING]).toMatch(/^sha256-/);
		expect(lock['src/lib/utils.ts']).toMatch(/^sha256-/);
		expect(lock['src/human-kit-theme.css']).toMatch(/^sha256-/);
		expect(Object.keys(lock).some((path) => path.startsWith('src/lib/components/ui/menu/'))).toBe(
			true
		);
	});

	it('updates an unmodified shared file, with or without --overwrite', async () => {
		const registry = await upstream('floating');
		await add('menu', '--registry', registry);
		expect(await read(FLOATING)).toContain('// upstream change');
		expect(logs).toContain(`wrote    ${FLOATING}`);
		expect(logs.some((line) => line.startsWith('warning: skipped'))).toBe(false);
	});

	it('keeps an edited shared file on --overwrite, and says how to replace it', async () => {
		const edited = (await read(FLOATING)) + '\n// max-sm: patch\n';
		await writeFile(join(cwd, FLOATING), edited);
		await writeFile(join(cwd, MENU), '<!-- mine -->');
		const registry = await upstream('floating');

		await add('menu', '--overwrite', '--registry', registry);
		expect(await read(FLOATING)).toBe(edited);
		// The named component's own file is replaced: that is what --overwrite asks for.
		expect(await read(MENU)).not.toBe('<!-- mine -->');
		expect(logs).toContain(
			`warning: skipped  ${FLOATING} (it has local edits; a shared file, which --overwrite keeps)`
		);
		expect(logs.find((line) => line.startsWith('To replace them:'))).toMatch(
			/ @human-kit\/design add menu --force$/
		);
		expect(logs.some((line) => line.includes('git diff'))).toBe(true);
	});

	it('keeps an edited shared file even when it has no upstream change', async () => {
		const edited = (await read(FLOATING)) + '\n// mine\n';
		await writeFile(join(cwd, FLOATING), edited);
		await add('menu', '--overwrite');
		expect(await read(FLOATING)).toBe(edited);
	});

	it('replaces an edited shared file with --force', async () => {
		await writeFile(join(cwd, FLOATING), '// mine\n');
		const registry = await upstream('floating');
		await add('menu', '--force', '--registry', registry);
		expect(await read(FLOATING)).toContain('// upstream change');
		expect(logs.some((line) => line.startsWith('warning: skipped'))).toBe(false);

		// The new hash is recorded: the next update goes through without --force.
		logs = [];
		const next = await upstream('floating', 'menu');
		await add('menu', '--registry', next);
		expect(logs.some((line) => line.startsWith('warning: skipped'))).toBe(false);
	});

	it('keeps an edited file of a named component unless --overwrite is given', async () => {
		await writeFile(join(cwd, MENU), '<!-- mine -->');
		await add('menu');
		expect(await read(MENU)).toBe('<!-- mine -->');
		expect(logs).toContain(`warning: skipped  ${MENU} (it has local edits)`);
		expect(logs.find((line) => line.startsWith('To replace them:'))).toMatch(
			/add menu --overwrite$/
		);
	});

	it('treats a differing file of an install without hashes as edited, then adopts it', async () => {
		// 0.3.0 and older wrote no lock.
		await rm(join(cwd, 'human-kit-lock.json'));
		const registry = await upstream('floating');

		await add('menu', '--overwrite', '--registry', registry);
		expect(await read(FLOATING)).not.toContain('// upstream change');
		expect(logs).toContain(
			`warning: skipped  ${FLOATING} (it differs from the registry and may have local edits: human-kit-lock.json has no record of it; a shared file, which --overwrite keeps)`
		);
		// The files that match the registry are recorded, thus they update cleanly from now on.
		const lock = await lockOf();
		expect(lock['src/lib/utils.ts']).toMatch(/^sha256-/);
		expect(lock[FLOATING]).toBeUndefined();
		expect(logs).toContain('wrote    human-kit-lock.json');

		logs = [];
		await add('menu', '--force', '--registry', registry);
		expect(await read(FLOATING)).toContain('// upstream change');
		expect((await lockOf())[FLOATING]).toMatch(/^sha256-/);
	});

	it('does not read a change of line endings as an edit', async () => {
		const crlf = (await read(FLOATING)).replace(/\n/g, '\r\n');
		await writeFile(join(cwd, FLOATING), crlf);
		await add('menu', '--overwrite');
		expect(logs.some((line) => line.startsWith('warning: skipped'))).toBe(false);
		expect(await read(FLOATING)).toBe(crlf);
	});

	it('leaves init idempotent: a second run writes nothing, the lock included', async () => {
		const lock = await read('human-kit-lock.json');
		await init();
		expect(logs.some((line) => /^(edited|wrote|removed) /.test(line))).toBe(false);
		expect(logs.some((line) => line.startsWith('warning: skipped'))).toBe(false);
		expect(await read('human-kit-lock.json')).toBe(lock);
	});
});

describe('registry', () => {
	it('has one item per name, and each file has the type of its item', () => {
		const names = items.map((item) => item.name);
		expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
		const mistyped = items.flatMap((item) =>
			item.files
				.filter((file) => file.type !== item.type)
				.map((file) => `${item.name}: ${file.path}`)
		);
		expect(mistyped).toEqual([]);
		// A lib file lands in `$lib`, a component in `$lib/components/ui`.
		for (const item of items) {
			const prefix = { 'registry:lib': 'lib/', 'registry:ui': 'ui/', 'registry:style': 'styles/' }[
				item.type
			];
			for (const file of item.files) expect(file.path.startsWith(prefix)).toBe(true);
		}
	});
});

describe('recipes', () => {
	// A recipe in a component's `<script module>` loads the component with it: importing
	// `searchFieldVariants` alone pulled the whole SearchField. Recipes live in plain modules.
	it('keeps every recipe and helper out of the .svelte files', () => {
		const offenders = items.flatMap((item) =>
			item.files
				.filter((file) => file.path.endsWith('.svelte'))
				.filter((file) => {
					const module = /<script[^>]*\bmodule\b[^>]*>([\s\S]*?)<\/script>/.exec(file.content);
					return (
						/\btv\(/.test(file.content) ||
						/^\s*export\s+(const|let|function)\b/m.test(module?.[1] ?? '')
					);
				})
				.map((file) => file.path)
		);
		expect(offenders).toEqual([]);
	});
});

describe('registry dependencies', () => {
	// The docs' content of each component: its `usage` is the smallest code that uses it.
	const contentDir = fileURLToPath(new URL('../../../docs/src/lib/content/', import.meta.url));

	/** Every item that `add <name>` copies. */
	function closure(name: string, seen = new Set<string>()) {
		if (seen.has(name)) return seen;
		seen.add(name);
		const item = items.find((entry) => entry.name === name);
		for (const dependency of item?.registryDependencies ?? []) closure(dependency, seen);
		return seen;
	}

	it('copies the checkbox with the checkbox group', async () => {
		await init();
		await add('checkbox-group');
		expect(existsSync(join(cwd, 'src/lib/components/ui/checkbox/index.ts'))).toBe(true);
		expect(existsSync(join(cwd, 'src/lib/components/ui/field/index.ts'))).toBe(true);
	});

	// What floats over a scroller is handled by one lib file and drawn by Scroll Edge: a part that
	// does it copies both.
	for (const name of ['drawer', 'dialog', 'scroll-area']) {
		it(`copies what ${name} floats its header and footer with`, async () => {
			await init();
			await add(name);
			for (const file of [
				'src/lib/scroll-under.ts',
				'src/lib/components/ui/scroll-edge/index.ts',
				'src/lib/components/ui/scroll-edge/scroll-edge-beside.svelte'
			]) {
				expect(existsSync(join(cwd, file)), file).toBe(true);
			}
			const theme = await read('src/human-kit-theme.css');
			expect(theme).toContain('[data-scroll-under]');
			const source =
				name === 'scroll-area'
					? await read('src/lib/components/ui/scroll-area/scroll-area.svelte')
					: await read(`src/lib/components/ui/${name}/${name}-body.svelte`);
			expect(source).toContain("from '$lib/scroll-under'");
		});
	}

	it('copies every part that the documented usage of an item imports', async () => {
		// Morph wraps any part; its usage shows it around an alert, which it does not need.
		const subjects: Record<string, string[]> = { morph: ['alert'] };
		const gaps: string[] = [];
		for (const item of items.filter((entry) => entry.type === 'registry:ui')) {
			const path = join(contentDir, `${item.name}.ts`);
			if (!existsSync(path)) continue;
			const usage = (await readFile(path, 'utf8')).match(/const usage = `([\s\S]*?)`;/)?.[1];
			if (!usage) continue;
			const copied = closure(item.name);
			for (const [, used] of usage.matchAll(/\$lib\/components\/ui\/([a-z0-9-]+)/g)) {
				if (copied.has(used) || subjects[item.name]?.includes(used)) continue;
				gaps.push(`${item.name} -> ${used}`);
			}
			// The npm packages it imports are installed with it, too.
			const installed = new Set(
				[...copied].flatMap(
					(name) => items.find((entry) => entry.name === name)?.dependencies.map(packageOf) ?? []
				)
			);
			for (const [, specifier] of usage.matchAll(/from\s+'([^'$.][^']*)'/g)) {
				const pkg = packageOf(specifier);
				if (pkg === 'svelte' || installed.has(pkg)) continue;
				gaps.push(`${item.name} -> npm ${pkg}`);
			}
		}
		expect(gaps).toEqual([]);
	});

	it('names the primitive parts that would say an English word of their own', () => {
		// These parts of @human-kit/ui name themselves in English, whatever the locale: the kit
		// names them from the labels instead.
		const parts = [
			'SearchFieldPrimitive.Clear',
			'ComboboxPrimitive.Clear',
			'AutocompletePrimitive.List',
			'ComboboxList'
		];
		const unnamed: string[] = [];
		for (const file of items.flatMap((item) => item.files)) {
			for (const part of parts) {
				for (const [tag] of file.content.matchAll(new RegExp(`<${part}\\b[^>]*>`, 'g'))) {
					if (!tag.includes('aria-label=')) unnamed.push(`${file.path}: ${part}`);
				}
			}
		}
		expect(unnamed).toEqual([]);
	});

	it('copies the shared labels with every part that says a word of its own', async () => {
		await init();
		await add('dialog');
		expect(await read('src/lib/labels.ts')).toContain('export function provideLabels(');
		expect(await read('src/lib/components/ui/dialog/dialog-content.svelte')).toContain(
			"from '$lib/labels'"
		);
	});
});

const IMPORT = /(?:from\s+|import\s+|import\(\s*)['"]([^'"]+)['"]/g;

/** Every file under `dir`, as an absolute path. */
async function walk(dir: string): Promise<string[]> {
	const entries = await readdir(dir, { withFileTypes: true });
	const files = await Promise.all(
		entries.map((entry) => {
			const path = join(dir, entry.name);
			return entry.isDirectory() ? walk(path) : [path];
		})
	);
	return files.flat();
}

/** True when an import resolves the way Vite and SvelteKit resolve it. */
function resolves(from: string, specifier: string) {
	// A subpath import resolves by Node's rules: the exact file, no extension or index added.
	if (specifier.startsWith('#lib/')) {
		const path = join(cwd, 'src/lib', specifier.slice('#lib/'.length));
		return existsSync(path) && statSync(path).isFile();
	}
	const base = specifier.startsWith('$lib/')
		? join(cwd, 'src/lib', specifier.slice('$lib/'.length))
		: join(dirname(from), specifier);
	const candidates = [base, `${base}.ts`, `${base}.svelte`, join(base, 'index.ts')];
	if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'));
	return candidates.some((path) => existsSync(path) && statSync(path).isFile());
}

describe('add every item', () => {
	// Adds all the items: slow on a busy machine.
	it('writes every file that the copied files import', { timeout: 30_000 }, async () => {
		await init();
		await add(...items.filter((item) => item.type === 'registry:ui').map((item) => item.name));

		const missing: string[] = [];
		for (const file of await walk(join(cwd, 'src/lib'))) {
			const content = await readFile(file, 'utf8');
			for (const [, specifier] of content.matchAll(IMPORT)) {
				if (!/^[$#]lib/.test(specifier) && !specifier.startsWith('.')) continue;
				if (!resolves(file, specifier)) {
					missing.push(`${relative(cwd, file).split(sep).join('/')} -> ${specifier}`);
				}
			}
			expect(content).not.toContain('@registry/');
		}
		expect(missing).toEqual([]);
	});
});

describe('a SvelteKit 3 project from sv create', () => {
	beforeEach(async () => {
		// `sv create` imports src/lib as #lib and puts the Tailwind import in src/routes/layout.css.
		await rm(join(cwd, 'src/app.css'));
		await mkdir(join(cwd, 'src/routes'));
		await writeFile(join(cwd, 'src/routes/layout.css'), "@import 'tailwindcss';\n");
		await writeFile(
			join(cwd, 'package.json'),
			JSON.stringify({
				name: 'app',
				imports: { '#lib': './src/lib/index.js', '#lib/*': './src/lib/*' },
				devDependencies: { tailwindcss: '^4.1.0' }
			})
		);
	});

	it('init finds the CSS file and uses the #lib alias', async () => {
		await init();
		const config = JSON.parse(await read('human-kit.json'));
		expect(config.css).toBe('src/routes/layout.css');
		expect(config.aliases).toEqual({ lib: '#lib', ui: '#lib/components/ui' });
		expect(await read('src/routes/layout.css')).toBe(WITH_FONT);
		expect(existsSync(join(cwd, 'src/routes/human-kit-font.css'))).toBe(true);
		expect(existsSync(join(cwd, 'src/routes/human-kit-theme.css'))).toBe(true);
	});

	it('init lets #lib/* find a folder index and a file without extension, once', async () => {
		await init();
		const pkg = JSON.parse(await read('package.json'));
		expect(pkg.imports).toEqual({
			'#lib': './src/lib/index.js',
			'#lib/*': ['./src/lib/*', './src/lib/*.js', './src/lib/*/index.js']
		});
		expect(logs.some((message) => message.startsWith('edited   package.json'))).toBe(true);

		// The second run finds the array and changes nothing; add still finds the folder.
		logs = [];
		const before = await read('package.json');
		await init();
		expect(await read('package.json')).toBe(before);
		expect(logs.some((message) => message.startsWith('edited   package.json'))).toBe(false);
		await add('menu');
		expect(existsSync(join(cwd, 'src/lib/components/ui/menu/index.ts'))).toBe(true);
	});

	it('leaves an array the user wrote for #lib/* as it is', async () => {
		const pkg = {
			name: 'app',
			imports: { '#lib/*': ['./src/lib/*', './src/lib/*.ts'] },
			devDependencies: { tailwindcss: '^4.1.0' }
		};
		await writeFile(join(cwd, 'package.json'), JSON.stringify(pkg));
		await init();
		expect(JSON.parse(await read('package.json')).imports).toEqual(pkg.imports);
		expect(JSON.parse(await read('human-kit.json')).aliases.lib).toBe('#lib');
	});

	it('warns when an older config still uses $lib, which SvelteKit 3 no longer has', async () => {
		await mkdir(join(cwd, 'node_modules/@sveltejs/kit'), { recursive: true });
		await writeFile(
			join(cwd, 'node_modules/@sveltejs/kit/package.json'),
			JSON.stringify({ name: '@sveltejs/kit', version: '3.5.2' })
		);
		await writeFile(
			join(cwd, 'human-kit.json'),
			JSON.stringify({
				registry: registryDir,
				css: 'src/routes/layout.css',
				aliases: { lib: '$lib', ui: '$lib/components/ui' }
			})
		);
		await add('button');
		expect(logs.some((message) => message.includes('SvelteKit 3 has no $lib alias'))).toBe(true);
	});

	it(
		'writes #lib imports with the file extension, which subpath imports need',
		{ timeout: 30_000 },
		async () => {
			await init();
			await add(...items.filter((item) => item.type === 'registry:ui').map((item) => item.name));

			const button = await read('src/lib/components/ui/button/button-variants.ts');
			expect(button).toContain("from '#lib/utils.ts'");
			const field = await read('src/lib/components/ui/select/select-trigger.svelte');
			expect(field).not.toContain('$lib');

			const missing: string[] = [];
			for (const file of await walk(join(cwd, 'src/lib'))) {
				const content = await readFile(file, 'utf8');
				expect(content).not.toContain('$lib');
				for (const [, specifier] of content.matchAll(IMPORT)) {
					if (specifier.startsWith('#lib') && !resolves(file, specifier)) {
						missing.push(`${relative(cwd, file).split(sep).join('/')} -> ${specifier}`);
					}
				}
			}
			expect(missing).toEqual([]);
		}
	);
});

describe('addThemeImport', () => {
	it('puts the import after the Tailwind import and moves nothing else', () => {
		const { css, changes } = addThemeImport("@import 'tailwindcss';\n@plugin 'x';\n");
		expect(css).toBe("@import 'tailwindcss';\n@import './human-kit-theme.css';\n@plugin 'x';\n");
		expect(changes).toHaveLength(1);
	});

	it('leaves a file that imports the theme already as it is', () => {
		const file = "@import 'tailwindcss';\n@plugin 'x';\n@import \"./human-kit-theme.css\";\n";
		expect(addThemeImport(file)).toMatchObject({ css: file, changes: [] });
	});

	it('without Tailwind, puts it after the imports at the top, where CSS still reads it', () => {
		const { css, hasTailwind } = addThemeImport("@charset 'utf-8';\n@import 'a.css';\nbody {}\n");
		expect(hasTailwind).toBe(false);
		expect(css).toBe(
			"@charset 'utf-8';\n@import 'a.css';\n@import './human-kit-theme.css';\nbody {}\n"
		);
	});

	it('without any import, puts it first', () => {
		expect(addThemeImport('body {}\n').css).toBe("@import './human-kit-theme.css';\nbody {}\n");
	});
});

describe('addStyleImport and removeStyleImport', () => {
	it('puts the font on the line after the theme, also at the end of a file', () => {
		const file = "@import 'tailwindcss';\n@import './human-kit-theme.css';";
		const { css } = addStyleImport(file, 'human-kit-font.css');
		expect(css).toBe(`${file}\n@import './human-kit-font.css';`);
		expect(addStyleImport(css, 'human-kit-font.css').changes).toEqual([]);
	});

	it('takes out only the line of the file', () => {
		const file = '@import \'tailwindcss\';\n@import "./human-kit-font.css";\nbody {}\n';
		expect(removeStyleImport(file, 'human-kit-font.css')).toEqual({
			css: "@import 'tailwindcss';\nbody {}\n",
			removed: true
		});
	});
});

describe('printed commands', () => {
	it('names the runner that started the CLI', () => {
		const agents: [string, string][] = [
			['pnpm/11.5.2 npm/? node/v22.18.0 win32 x64', 'pnpm dlx'],
			['npm/10.9.2 node/v22.18.0 linux x64 workspaces/false', 'npx'],
			['yarn/4.9.1 npm/? node/v22.18.0 darwin arm64', 'yarn dlx'],
			['yarn/1.22.22 npm/? node/v22.18.0 darwin arm64', 'npx'],
			['bun/1.2.19 npm/? node/v24.3.0 linux x64', 'bunx']
		];
		for (const [agent, runner] of agents) expect(runnerOf(cwd, agent)).toBe(runner);
	});

	it("falls back to the project's package manager", async () => {
		await writeFile(join(cwd, 'pnpm-lock.yaml'), '');
		expect(runnerOf(cwd, '')).toBe('pnpm dlx');
	});

	it('prints the hints with the runner in use', async () => {
		const saved = process.env.npm_config_user_agent;
		process.env.npm_config_user_agent = 'pnpm/11.5.2 npm/? node/v22.18.0 win32 x64';
		try {
			await init();
			expect(logs).toContain('Done. Add a component: pnpm dlx @human-kit/design add button');
			await add('button');
			await writeFile(join(cwd, 'src/lib/components/ui/button/button.svelte'), '<!-- mine -->');
			logs = [];
			await add('button');
			expect(logs).toContain('To replace them: pnpm dlx @human-kit/design add button --overwrite');
			await rm(join(cwd, 'human-kit.json'));
			await expect(add('button')).rejects.toThrow('Run pnpm dlx @human-kit/design init first.');
		} finally {
			if (saved === undefined) delete process.env.npm_config_user_agent;
			else process.env.npm_config_user_agent = saved;
		}
	});
});

describe('an item from a registry that is not trusted', () => {
	const file = (path: string, type = 'registry:ui') => ({ path, type, content: 'x' });
	const item = (name: string, changes: object) => ({
		name,
		type: 'registry:ui',
		title: '',
		description: '',
		dependencies: [],
		registryDependencies: [],
		files: [file(`ui/${name}/index.ts`)],
		...changes
	});

	it.each([
		['a path that goes up', { files: [file('ui/../../../../../escaped.txt')] }],
		['a path with backslashes', { files: [file('ui/..\\..\\escaped.txt')] }],
		['an absolute path', { files: [file('/tmp/escaped.txt')] }],
		['a path outside its folder', { files: [file('lib/bad.ts')] }],
		['a name that is a path', { name: '/../../escaped', type: 'registry:style' }],
		['a type from the prototype', { type: 'constructor' }],
		['a dependency with a command', { dependencies: ['a@1$(touch escaped.txt)'] }],
		['a dependency with a quote', { dependencies: ['a@1" & echo x & "'] }],
		['a dependency with a variable', { dependencies: ['a@%PATH%'] }],
		['a dependency that is a flag', { dependencies: ['--global-dir=/tmp'] }],
		['a dependency from a URL', { dependencies: ['a@https://example.com/a.tgz'] }],
		['a registry dependency that is a path', { registryDependencies: ['../bad'] }]
	])('refuses %s and writes nothing', async (_, changes) => {
		const registry = await mkdtemp(join(tmpdir(), 'hk-bad-'));
		await writeFile(join(registry, 'bad.json'), JSON.stringify(item('bad', changes)));
		await init();
		const before = await readdir(cwd, { recursive: true });
		// With the install on: it must stop before the package manager starts.
		await expect(run(['add', 'bad', '--registry', registry], cwd, logger)).rejects.toThrow(
			'is not valid'
		);
		expect(await readdir(cwd, { recursive: true })).toEqual(before);
		await rm(registry, { recursive: true, force: true });
	});

	it('takes the version ranges of npm', () => {
		const dependencies = ['a@^1.0.0', '@b/c@>=1.2 <3', 'd@1.x || 2.x', 'e@~1.0.0-beta.1', 'f@*'];
		expect(validateItem(item('good', { dependencies }), 'good').dependencies).toEqual(dependencies);
	});

	it('refuses an alias that leaves the lib folder', async () => {
		await init();
		const config = JSON.parse(await read('human-kit.json'));
		config.aliases.ui = '$lib/../../..';
		await writeFile(join(cwd, 'human-kit.json'), JSON.stringify(config));
		await expect(add('button')).rejects.toThrow('must not contain ".."');
	});
});
