/**
 * The CSS a Tailwind app ships for one page, built the way @tailwindcss/vite builds it, but from
 * only the files that page imports.
 *
 * A Tailwind app has one stylesheet for the whole app, so the CSS of a component cannot be read
 * off a page of a bigger app: every page ships the classes of every page. With a copy-paste
 * registry the honest question is "what does adding this component cost", and that is the
 * stylesheet of an app holding only that component. This module answers it without a build per
 * component: it follows the page's imports through the app's own source (never node_modules,
 * which Tailwind does not scan either), scans exactly those files for candidates, and compiles
 * the app's root CSS file with the app's own Tailwind version.
 */

import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const IMPORT_RE =
	/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.js', '.svelte'];

async function isFile(file) {
	try {
		return (await stat(file)).isFile();
	} catch {
		return false;
	}
}

/** Resolves an import of the app's own source to a file, or null for a package. */
async function resolveImport(app, from, specifier) {
	let base;
	if (specifier.startsWith('#lib/') || specifier.startsWith('$lib/')) {
		base = path.join(app, 'src/lib', specifier.slice(5));
	} else if (specifier === '#lib' || specifier === '$lib') {
		base = path.join(app, 'src/lib/index');
	} else if (specifier.startsWith('@/')) {
		base = path.join(app, 'src', specifier.slice(2));
	} else if (specifier.startsWith('./') || specifier.startsWith('../')) {
		base = path.resolve(path.dirname(from), specifier);
	} else {
		return null;
	}
	const stem = base.replace(/\.js$/, '');
	const candidates = [
		base,
		...SOURCE_EXTENSIONS.map((extension) => stem + extension),
		...SOURCE_EXTENSIONS.map((extension) => path.join(base, `index${extension}`))
	];
	for (const candidate of candidates) {
		if (path.extname(candidate) === '.css') return null;
		if (await isFile(candidate)) return candidate;
	}
	return null;
}

/** Every source file of the app reachable from `entries`. */
export async function reachableFiles(app, entries) {
	const seen = new Set();
	const queue = [...entries];
	while (queue.length) {
		const file = queue.pop();
		if (seen.has(file)) continue;
		seen.add(file);
		const source = await readFile(file, 'utf8');
		for (const match of source.matchAll(IMPORT_RE)) {
			const specifier = match[1] ?? match[2] ?? match[3];
			const resolved = await resolveImport(app, file, specifier);
			if (resolved && !seen.has(resolved)) queue.push(resolved);
		}
	}
	return [...seen];
}

async function tailwindOf(app) {
	const requireFromApp = createRequire(path.join(app, 'package.json'));
	const requireFromPlugin = createRequire(requireFromApp.resolve('@tailwindcss/vite'));
	const node = await import(pathToFileURL(requireFromPlugin.resolve('@tailwindcss/node')).href);
	const oxide = requireFromPlugin('@tailwindcss/oxide');
	return { compile: node.compile, optimize: node.optimize, Scanner: oxide.Scanner };
}

/**
 * Builds the minified stylesheet of an app limited to `files`.
 * @param {string} app the app folder
 * @param {string} cssFile the app's root CSS file (the one importing tailwindcss)
 * @param {string[]} files the source files Tailwind may scan
 */
export async function buildCss(app, cssFile, files) {
	const { compile, optimize, Scanner } = await tailwindOf(app);
	const input = await readFile(cssFile, 'utf8');
	const compiler = await compile(input, {
		base: path.dirname(cssFile),
		shouldRewriteUrls: true,
		onDependency: () => {}
	});
	const sources = [
		...files.map((file) => ({ base: path.dirname(file), pattern: path.basename(file), negated: false })),
		// `@source` lines of the CSS itself still apply, as they do in a real build.
		...compiler.sources
	];
	const scanner = new Scanner({ sources });
	const css = compiler.build(scanner.scan());
	const optimized = optimize(css, { minify: true });
	return typeof optimized === 'string' ? optimized : optimized.code;
}
