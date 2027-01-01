import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { aliasToPath, libAliasWarning } from '../config.ts';
import { addStyleImport, addThemeImport, styleFile, THEME_FILE } from '../css.ts';
import {
	buildTimeDependencies,
	cliCommand,
	detectPackageManager,
	install,
	installCommand,
	misplacedDependencies,
	missingDependencies,
	outdatedDependencies,
	splitDependencies
} from '../install.ts';
import { hashContent, LOCK_FILE, readLock, writeLock } from '../lock.ts';
import { REMOVED, resolveItems } from '../registry.ts';
import { transformImports } from '../transform.ts';
import type { Config, Logger, RegistryFile, RegistryItem } from '../types.ts';

export type AddOptions = {
	cwd: string;
	config: Config;
	names: string[];
	/**
	 * Replaces the files of the named items even when they have local edits. The files of the items
	 * they pull in (shared lib files such as `control.ts`) are still kept when edited.
	 */
	overwrite?: boolean;
	/** Replaces every file that differs from the registry, shared files with local edits too. */
	force?: boolean;
	/** Installs the missing npm packages. When false, the command only shows them. */
	install?: boolean;
	logger: Logger;
};

export type SkippedFile = {
	path: string;
	/** `edited`: its hash differs from the one recorded when the CLI wrote it. `unknown`: no hash. */
	reason: 'edited' | 'unknown';
	/** It belongs to an item that was pulled in, not named: `--overwrite` does not replace it. */
	shared: boolean;
};

export type AddResult = {
	written: string[];
	skipped: string[];
	/** The skipped files, with why each was kept. */
	kept: SkippedFile[];
	/** The npm packages that the project did not have. */
	dependencies: string[];
};

function targetOf(cwd: string, config: Config, item: RegistryItem, file: RegistryFile) {
	if (file.type === 'registry:lib') {
		return join(aliasToPath(cwd, config.aliases.lib), file.path.replace(/^lib\//, ''));
	}
	if (file.type === 'registry:ui') {
		return join(aliasToPath(cwd, config.aliases.ui), file.path.replace(/^ui\//, ''));
	}
	// A style (the theme, the font) goes into a file of its own, next to the CSS file of the app.
	return join(dirname(join(cwd, config.css)), styleFile(item.name));
}

/**
 * Adds the import of a style file (the theme, the font) to the CSS file of the app, and lists what
 * changed in it: the user's own lines are never moved without a word.
 */
async function importStyle(
	cwd: string,
	config: Config,
	name: string,
	content: string,
	logger: Logger
) {
	const target = join(cwd, config.css);
	if (!existsSync(target)) {
		throw new Error(`${config.css} does not exist. Set "css" in human-kit.json to your CSS file.`);
	}
	const current = await readFile(target, 'utf8');
	const file = styleFile(name);
	const themeImports = content.match(/^@import\s+[^;]+;/gm) ?? [];
	const { css, hasTailwind, changes } =
		file === THEME_FILE
			? addThemeImport(current, THEME_FILE, themeImports)
			: addStyleImport(current, file);
	if (!hasTailwind && file === THEME_FILE) {
		logger.warn(`${config.css} has no @import 'tailwindcss'. The theme needs Tailwind CSS v4.`);
	}
	if (css === current) return;
	await writeFile(target, css);
	for (const change of changes) logger.info(`edited   ${config.css}: ${change}`);
}

/**
 * Warns about each kept file, then prints the command that replaces them. The names are the ones
 * the user gave, thus the command can be pasted as it is.
 */
function reportSkipped(cwd: string, options: AddOptions, kept: SkippedFile[], logger: Logger) {
	if (kept.length === 0) return;
	for (const { path, reason, shared } of kept) {
		const why =
			reason === 'edited'
				? 'it has local edits'
				: `it differs from the registry and may have local edits: ${LOCK_FILE} has no record of it`;
		const note = shared && options.overwrite ? '; a shared file, which --overwrite keeps' : '';
		logger.warn(`skipped  ${path} (${why}${note})`);
	}
	const names = options.names.join(' ');
	const flag = kept.some((file) => file.shared) ? '--force' : '--overwrite';
	logger.info(`To replace them: ${cliCommand(cwd, `add ${names} ${flag}`)}`);
	logger.info(
		'That drops your edits: commit first, then compare with git diff and put back what you need. ' +
			'Keep app-specific changes in a file of your own, or pass a class to the component, so ' +
			'updates replace the kit files cleanly.'
	);
}

export async function add(options: AddOptions): Promise<AddResult> {
	const { cwd, config, logger } = options;
	const aliasWarning = libAliasWarning(cwd, config);
	if (aliasWarning) logger.warn(aliasWarning);
	const items = await resolveItems(config.registry, options.names, cwd);
	const result: AddResult = { written: [], skipped: [], kept: [], dependencies: [] };
	const dependencies: string[] = [];
	const named = new Set(options.names);
	const lock = await readLock(cwd);
	const lockBefore = JSON.stringify(lock.files);
	const hadLock = existsSync(join(cwd, LOCK_FILE));

	// The theme is useless without the import in the app's CSS: stop before writing anything.
	const hasStyle = items.some((item) => item.type === 'registry:style');
	if (hasStyle && !existsSync(join(cwd, config.css))) {
		throw new Error(`${config.css} does not exist. Set "css" in human-kit.json to your CSS file.`);
	}

	for (const item of items) {
		dependencies.push(...item.dependencies);

		for (const file of item.files) {
			const target = targetOf(cwd, config, item, file);
			const shown = relative(cwd, target).replaceAll('\\', '/');

			const content = transformImports(file.content, config);
			const hash = hashContent(content);
			if (existsSync(target)) {
				const current = hashContent(await readFile(target, 'utf8'));
				if (current === hash) {
					lock.files[shown] = hash;
					continue;
				}
				// A file still as the CLI wrote it takes the new version: it has nothing to lose.
				const recorded = lock.files[shown];
				if (recorded !== current) {
					const shared = !named.has(item.name);
					const replace = options.force || (options.overwrite && !shared);
					if (!replace) {
						result.skipped.push(shown);
						result.kept.push({ path: shown, reason: recorded ? 'edited' : 'unknown', shared });
						continue;
					}
				}
			}
			await mkdir(dirname(target), { recursive: true });
			await writeFile(target, content);
			lock.files[shown] = hash;
			result.written.push(shown);
		}
	}

	if (JSON.stringify(lock.files) !== lockBefore) {
		await writeLock(cwd, lock);
		if (!hadLock) result.written.push(LOCK_FILE);
	}

	for (const path of result.written) logger.info(`wrote    ${path}`);
	for (const item of items) {
		const style = item.files.find((file) => file.type === 'registry:style');
		if (style) await importStyle(cwd, config, item.name, style.content, logger);
	}
	reportSkipped(cwd, options, result.kept, logger);

	// An update of the sidebar says nothing of the list its links used to come from: say it.
	const ui = aliasToPath(cwd, config.aliases.ui);
	if (items.some((item) => item.name === 'sidebar') && existsSync(join(ui, 'nav-list'))) {
		logger.warn(REMOVED.get('nav-list')!);
	}

	// Packages only the CSS imports are dev dependencies: see buildTimeDependencies.
	const buildTime = buildTimeDependencies(items);
	result.dependencies = await missingDependencies(cwd, dependencies);
	const groups = splitDependencies(result.dependencies, buildTime);
	const manager = detectPackageManager(cwd);
	for (const [specs, dev] of [
		[groups.runtime, false],
		[groups.dev, true]
	] as const) {
		if (specs.length === 0) continue;
		if (options.install === false) {
			const what = dev ? 'the build-time dependencies' : 'the dependencies';
			logger.info(`Install ${what}: ${installCommand(manager, specs, { dev }).join(' ')}`);
		} else {
			install(cwd, specs, { dev });
		}
	}

	const misplaced = await misplacedDependencies(cwd, buildTime);
	if (misplaced.length > 0) {
		const verb = manager === 'npm' ? 'uninstall' : 'remove';
		const specs = misplaced.map(
			(name) => dependencies.find((spec) => spec.startsWith(`${name}@`)) ?? name
		);
		const one = misplaced.length === 1;
		logger.warn(
			`${misplaced.join(', ')} ${one ? 'is' : 'are'} only imported by CSS: move ${one ? 'it' : 'them'} to devDependencies, since a SvelteKit build fails with ${one ? 'it' : 'them'} in dependencies. ` +
				`${manager} ${verb} ${misplaced.join(' ')} && ${installCommand(manager, specs, { dev: true }).join(' ')}`
		);
	}

	for (const { name, installed, range } of await outdatedDependencies(cwd, dependencies)) {
		const command = installCommand(manager, [`${name}@${range}`], { dev: buildTime.has(name) });
		logger.warn(
			`${name} ${installed} is older than the ${range} the components are built for. Update it: ${command.join(' ')}`
		);
	}

	return result;
}
