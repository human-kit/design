#!/usr/bin/env node
/**
 * End to end: scaffolds a fresh SvelteKit app with adapter-node and Tailwind, runs `init` and
 * `add` of the built CLI against the local registry, uses the components in a page, and runs the
 * production build. A dependency saved in the wrong place (`tw-animate-css` in `dependencies`
 * broke the server build up to 0.4.2) fails here, as it fails for a user.
 *
 *   pnpm run registry:build && pnpm --filter @human-kit/design build
 *   node packages/cli/test/e2e/sveltekit-build.mjs [npm|pnpm] [--keep]
 *
 * The app goes in a temporary folder outside the repo, so the repo's pnpm workspace does not
 * adopt it. It needs the network: `sv` and the app's packages come from npm.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SV = 'sv@1.9.0';
const COMPONENTS = ['button', 'select', 'combobox', 'dialog', 'menu', 'tooltip', 'table'];

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const cli = join(repo, 'packages/cli/dist/bin.js');
const registry = join(repo, 'docs/static/r');
const manager = process.argv.find((arg) => ['npm', 'pnpm'].includes(arg)) ?? 'npm';
const keep = process.argv.includes('--keep');

for (const [path, build] of [
	[cli, 'pnpm --filter @human-kit/design build'],
	[join(registry, 'index.json'), 'pnpm run registry:build']
]) {
	if (!existsSync(path)) throw new Error(`${path} is missing: run ${build} first.`);
}

function run(command, cwd) {
	console.log(`\n$ ${command}`);
	// One string with a shell: it finds `npx.cmd` and `pnpm.cmd` on Windows.
	const result = spawnSync(command, { cwd, stdio: 'inherit', shell: true });
	if (result.status !== 0) throw new Error(`failed (${result.status}): ${command}`);
}

// The real path: on Windows the temp folder can come as an 8.3 short name, which SvelteKit's
// build manifest does not match.
const root = await mkdtemp(join(realpathSync.native(tmpdir()), 'hk-e2e-'));
const app = join(root, 'app');
try {
	run(
		`npx --yes ${SV} create app --template minimal --types ts ` +
			`--add "tailwindcss=plugins:none" "sveltekit-adapter=adapter:node" --install ${manager}`,
		root
	);
	run(`node "${cli}" init --registry "${registry}"`, app);
	run(`node "${cli}" add ${COMPONENTS.join(' ')}`, app);

	// The components in a page, so the build compiles them and their imports, CSS included.
	// The alias is the one init chose: `$lib`, or `#lib` on a SvelteKit with subpath imports.
	const { aliases } = JSON.parse(await readFile(join(app, 'human-kit.json'), 'utf8'));
	await writeFile(
		join(app, 'src/routes/+page.svelte'),
		`<script lang="ts">
	import * as Button from '${aliases.ui}/button/index.ts';
	import * as Select from '${aliases.ui}/select/index.ts';
	import * as Dialog from '${aliases.ui}/dialog/index.ts';
</script>

<Button.Root>Save</Button.Root>
<Select.Root items={[{ id: 'a', label: 'A' }]}>
	<Select.Label>Pick</Select.Label>
	<Select.Trigger />
	<Select.Content>
		<Select.Item id="a">A</Select.Item>
	</Select.Content>
</Select.Root>
<Dialog.Root>
	<Dialog.Trigger>Open</Dialog.Trigger>
	<Dialog.Content>
		<Dialog.Header><Dialog.Title>Title</Dialog.Title></Dialog.Header>
	</Dialog.Content>
</Dialog.Root>
`
	);

	const pkg = JSON.parse(await readFile(join(app, 'package.json'), 'utf8'));
	for (const name of ['tw-animate-css', '@fontsource-variable/geist']) {
		if (pkg.dependencies?.[name]) throw new Error(`${name} was saved in dependencies.`);
		if (!pkg.devDependencies?.[name]) throw new Error(`${name} is not in devDependencies.`);
	}
	for (const name of ['@human-kit/ui', 'clsx', 'tailwind-merge']) {
		if (!pkg.dependencies?.[name]) throw new Error(`${name} is not in dependencies.`);
	}

	run(`${manager} run build`, app);
	if (!existsSync(join(app, 'build/index.js')))
		throw new Error('The build wrote no build/index.js.');
	console.log(
		`\nok: a fresh SvelteKit + adapter-node app with ${manager} builds after init and add.`
	);
} finally {
	if (keep) console.log(`kept ${app}`);
	else await rm(root, { recursive: true, force: true });
}
