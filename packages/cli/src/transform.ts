import type { Config } from './types.ts';

/**
 * The file a registry path names, with its extension. A subpath import (`#lib`) resolves by
 * Node's rules: TypeScript and Vite add no extension and look up no `index`.
 * `lib/utils` -> `utils.ts`, `ui/button` -> `button/index.ts`, `ui/field/recipes` -> `recipes.ts`.
 */
function withExtension(kind: 'lib' | 'ui', path: string) {
	if (/\.(ts|js|svelte)$/.test(path)) return path;
	if (kind === 'ui' && !path.includes('/')) return `${path}/index.ts`;
	return `${path}.ts`;
}

/** Rewrites the registry import paths to the aliases of the project. */
export function transformImports(content: string, config: Config) {
	return content.replace(
		/(['"])@registry\/(lib|ui)\/([^'"]+)\1/g,
		(_, quote: string, kind: 'lib' | 'ui', path: string) => {
			const alias = config.aliases[kind];
			const target = alias.startsWith('#') ? withExtension(kind, path) : path;
			return `${quote}${alias}/${target}${quote}`;
		}
	);
}
