import { existsSync, statSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildRegistry, type RegistryItem } from '../../../registry/scripts/build.ts';
import { injectTheme } from '../src/css.ts';
import { run } from '../src/index.ts';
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
const add = (...args: string[]) => run(['add', ...args, '--no-install'], cwd, logger);

describe('init', () => {
	it('writes the config, the utils and the theme', async () => {
		await init();

		const config = JSON.parse(await read('human-kit.json'));
		expect(config.aliases).toEqual({ lib: '$lib', ui: '$lib/components/ui' });
		expect(await read('src/lib/utils.ts')).toContain('export function cn(');

		const css = await read('src/app.css');
		expect(css.startsWith("@import 'tailwindcss';\n@import 'tw-animate-css';")).toBe(true);
		expect(css).toContain('--primary:');
		expect(css).toContain('@custom-variant dark');
	});

	it('does not add a second copy of the theme', async () => {
		await init();
		const first = await read('src/app.css');
		await init();
		expect(await read('src/app.css')).toBe(first);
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

	it('shows the missing npm packages with their version range', async () => {
		await init();
		logs = [];
		await add('select');

		const line = logs.find((message) => message.startsWith('Install the dependencies:'));
		expect(line).toMatch(/@human-kit\/ui@\^\d/);
		expect(line).toMatch(/@lucide\/svelte@/);
		expect(line).not.toMatch(/tailwindcss@/);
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
		}
		expect(gaps).toEqual([]);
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
	const base = specifier.startsWith('$lib/')
		? join(cwd, 'src/lib', specifier.slice('$lib/'.length))
		: join(dirname(from), specifier);
	const candidates = [base, `${base}.ts`, `${base}.svelte`, join(base, 'index.ts')];
	if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'));
	return candidates.some((path) => existsSync(path) && statSync(path).isFile());
}

describe('add every item', () => {
	it('writes every file that the copied files import', async () => {
		await init();
		await add(...items.filter((item) => item.type === 'registry:ui').map((item) => item.name));

		const missing: string[] = [];
		for (const file of await walk(join(cwd, 'src/lib'))) {
			const content = await readFile(file, 'utf8');
			for (const [, specifier] of content.matchAll(IMPORT)) {
				if (!specifier.startsWith('$lib') && !specifier.startsWith('.')) continue;
				if (!resolves(file, specifier)) {
					missing.push(`${relative(cwd, file).split(sep).join('/')} -> ${specifier}`);
				}
			}
			expect(content).not.toContain('@registry/');
		}
		expect(missing).toEqual([]);
	});
});

describe('injectTheme', () => {
	it('puts the theme imports after the Tailwind import', () => {
		const { css } = injectTheme(
			"@import 'tailwindcss';\n@plugin 'x';\n",
			"@import 'tw-animate-css';\n:root { --a: 1; }"
		);
		expect(css.split('\n').slice(0, 3)).toEqual([
			"@import 'tailwindcss';",
			"@import 'tw-animate-css';",
			"@plugin 'x';"
		]);
	});

	it('replaces the block between the markers', () => {
		const first = injectTheme("@import 'tailwindcss';\n", ':root { --a: 1; }').css;
		const second = injectTheme(first, ':root { --a: 2; }').css;
		expect(second).toContain('--a: 2;');
		expect(second).not.toContain('--a: 1;');
	});
});
