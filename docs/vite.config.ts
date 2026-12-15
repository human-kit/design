import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin, type Rollup } from 'vite';

type GetManualChunk = Rollup.GetManualChunk;
type ModuleInfo = Parameters<GetManualChunk>[1]['getModuleInfo'];

// The parts of the kit that nearly every page draws: the shell, the code toggles and the
// playground panel use them. Then a few small ones that many demos show, cheaper in the shared
// chunk than as a file of their own each. Their code, with all it imports, goes into one chunk.
const CORE = [
	'button',
	'checkbox',
	'collapsible',
	'drawer',
	'input',
	'popover',
	'radio-group',
	'select',
	'switch',
	'toggle',
	'toggle-group',
	'tooltip',
	'avatar',
	'badge',
	'checkbox-group',
	'kbd',
	'morph',
	'separator',
	'spinner'
];
// The playground panel seeds the chunk too, so every part it draws joins it whatever its name: a
// part in a chunk of its own that the panel imported would import the kit back, and one of the
// two chunks would read a binding of the other before it is set (SettingsList, 0.8.1).
const CORE_SEED = new RegExp(
	`/registry/src/(ui/(${CORE.join('|')})/index\\.ts|lib/[^/]+\\.ts)$|/@human-kit/ui/dist/tabs/index\\.js$|/docs/src/lib/playground/[^/]+\\.(svelte|ts)$`
);
const SHARED_PRIMITIVES = new Set([
	'hooks',
	'internal',
	'label',
	'locale-provider',
	'portal',
	'primitives',
	'utils'
]);
const SHIKI_SEED = /\/docs\/src\/lib\/highlight\.ts$/;
// The Svelte and SvelteKit runtime: every page loads it first.
const RUNTIME =
	/\/node_modules\/(\.pnpm\/[^/]+\/node_modules\/)?(svelte|esm-env|devalue|@sveltejs)\//;

const slash = (id: string) => id.replaceAll('\\', '/');

/** Every module a seed reaches through static imports: what loads whenever the seed does. */
function closure(seeds: string[], info: ModuleInfo, skip = new Set<string>()) {
	const seen = new Set<string>();
	const queue = [...seeds];
	while (queue.length > 0) {
		const id = queue.pop()!;
		if (seen.has(id) || skip.has(id)) continue;
		seen.add(id);
		queue.push(...(info(id)?.importedIds ?? []));
	}
	return seen;
}

type Sets = { runtime: Set<string>; kit: Set<string>; shiki: Set<string> };

/** The group a module is put in by name, or nothing: see `manualChunks`. */
function named(id: string, sets: Sets, info: ModuleInfo) {
	const path = slash(id);
	if (sets.runtime.has(id)) return 'runtime';
	if (sets.kit.has(id)) return 'kit';
	if (sets.shiki.has(id)) return 'shiki';
	// What a component page loads for itself (its demos, their source, its content and its
	// playground) is one chunk per component, not one per file. A demo that the landing page
	// imports on its own keeps its own chunk, so the landing does not load a whole page's worth.
	const own = path.match(
		/\/docs\/src\/lib\/(?:demos\/([^/]+)\/[^/]+\.svelte(?:\?raw)?|content\/([^/.]+)\.ts|playgrounds\/([^/.]+)\.svelte)$/
	);
	if (own && (info(id)?.importers ?? []).length === 0) return `page-${own[1] ?? own[2] ?? own[3]}`;
	// The rarer parts of the kit: one chunk per component, whichever pages share it. Not the
	// primitives' shared helpers: one chunk of all of them would load for any part.
	const part = path.match(/\/registry\/src\/ui\/([^/]+)\/|\/@human-kit\/ui\/dist\/([^/]+)\//);
	if (part && !SHARED_PRIMITIVES.has(part[2])) return `ui-${part[1] ?? part[2]}`;
}

// The docs' own frame (header, sidebar, outline, code blocks and the helpers they use), which
// every page loads: one chunk instead of a file per component. The landing's own parts stay out.
const SHELL = /\/docs\/src\/lib\/(shell\/|components\/|[^/]+\.ts$)|\/registry\/registry\.json$/;
const shellOrNothing = (id: string) => (SHELL.test(slash(id)) ? 'shell' : undefined);

function hash(text: string) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	return (h >>> 0).toString(36);
}

// Worked out once per build: the client and the server builds run in the same process.
let built: { info: ModuleInfo; chunkOf: (id: string) => string | undefined } | undefined;

function plan(ids: string[], info: ModuleInfo) {
	// The runtime with all it imports (Svelte uses clsx, which the kit uses too): a module shared
	// by the runtime and the kit must sit with the runtime, or the two chunks import each other
	// and one reads a binding of the other before it is set.
	const runtime = closure(
		ids.filter((id) => RUNTIME.test(slash(id))),
		info
	);
	const kit = closure(
		ids.filter((id) => CORE_SEED.test(slash(id))),
		info,
		runtime
	);
	const shiki = closure(
		ids.filter((id) => SHIKI_SEED.test(slash(id))),
		info,
		new Set([...runtime, ...kit])
	);
	const sets = { runtime, kit, shiki };
	// The named groups that load a module through static imports. 'app' stands for SvelteKit's
	// own entries and route nodes, which Rollup places by itself.
	const reach = new Map<string, Set<string>>();
	const reachOf = (id: string, path: Set<string>): Set<string> => {
		const known = reach.get(id);
		if (known) return known;
		const group = named(id, sets, info);
		if (group) return new Set([group]);
		const importers = info(id)?.importers ?? [];
		const found = new Set<string>(importers.length === 0 ? ['app'] : []);
		for (const importer of importers) {
			if (path.has(importer)) continue;
			for (const g of reachOf(importer, new Set(path).add(importer))) found.add(g);
		}
		if (path.size === 1) reach.set(id, found);
		return found;
	};
	return (id: string) => {
		const group = named(id, sets, info);
		if (group) return group;
		// Rollup pulls any module a named chunk imports into that chunk unless it is named too:
		// the code shared by the playgrounds would land in the first page's chunk, loaded by all.
		// So a module that named groups import goes in a chunk per set of groups that load it.
		// One that only the app reaches is left to Rollup. One that the app reaches as well as
		// a page joins the common chunk: the shell's small helpers and icons, which every page
		// loads anyway, in one file rather than a dozen.
		const groups = [...reachOf(id, new Set([id]))].sort();
		if (groups.includes('app')) return groups.length === 1 ? shellOrNothing(id) : 'kit';
		return groups.length === 1 ? groups[0] : `shared-${hash(groups.join(','))}`;
	};
}

/**
 * Each component page loads its own demos and playground, thus Rollup cuts the code they share
 * into a chunk per set of pages: dozens of tiny files. The chunks are planned by hand instead:
 * the kit's common parts in one chunk that every page loads, Shiki in one lazy chunk that only an
 * opened code panel fetches, one chunk per component page and one per rarer part of the kit.
 */
const manualChunks: GetManualChunk = (id, { getModuleIds, getModuleInfo }) => {
	if (built?.info !== getModuleInfo)
		built = { info: getModuleInfo, chunkOf: plan([...getModuleIds()], getModuleInfo) };
	return built.chunkOf(id);
};

/**
 * Fails the browser's build when two of its chunks import each other, directly or through
 * others. The chunks are planned by hand, and a cycle between them breaks every page only in the
 * production build: the dev server serves one file per module and never shows it.
 */
const noChunkCycles: Plugin = {
	name: 'no-chunk-cycles',
	applyToEnvironment: (environment) => environment.name === 'client',
	generateBundle(_, bundle) {
		const imports = new Map<string, string[]>();
		for (const file of Object.values(bundle)) {
			if (file.type === 'chunk') imports.set(file.fileName, file.imports);
		}
		const state = new Map<string, 'open' | 'done'>();
		const walk = (name: string, trail: string[]) => {
			state.set(name, 'open');
			for (const next of imports.get(name) ?? []) {
				if (state.get(next) === 'open') {
					const cycle = [...trail.slice(trail.indexOf(next)), next];
					const names = cycle.map((file) => (bundle[file] as Rollup.OutputChunk).name);
					this.error(`Chunks import each other: ${names.join(' -> ')}`);
				}
				if (!state.has(next)) walk(next, [...trail, next]);
			}
			state.set(name, 'done');
		};
		for (const name of imports.keys()) if (!state.has(name)) walk(name, [name]);
	}
};

export default defineConfig({
	plugins: [tailwindcss(), sveltekit(), noChunkCycles],
	// The browser's build only: the server's chunks are not fetched by anyone.
	environments: { client: { build: { rollupOptions: { output: { manualChunks } } } } },
	server: {
		fs: {
			// The docs import the components from ../registry.
			allow: ['..']
		}
	}
});
