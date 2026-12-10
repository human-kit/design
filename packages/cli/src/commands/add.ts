import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { aliasToPath, libAliasWarning } from '../config.ts';
import { addStyleImport, addThemeImport, styleFile, THEME_FILE } from '../css.ts';
import {
	cliCommand,
	detectPackageManager,
	install,
	installCommand,
	missingDependencies,
	outdatedDependencies
} from '../install.ts';
import { resolveItems } from '../registry.ts';
import { transformImports } from '../transform.ts';
import type { Config, Logger, RegistryFile, RegistryItem } from '../types.ts';

export type AddOptions = {
	cwd: string;
	config: Config;
	names: string[];
	/** Replaces a file that is different from the registry. */
	overwrite?: boolean;
	/** Installs the missing npm packages. When false, the command only shows them. */
	install?: boolean;
	logger: Logger;
};

export type AddResult = {
	written: string[];
	skipped: string[];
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

export async function add(options: AddOptions): Promise<AddResult> {
	const { cwd, config, logger } = options;
	const aliasWarning = libAliasWarning(cwd, config);
	if (aliasWarning) logger.warn(aliasWarning);
	const items = await resolveItems(config.registry, options.names, cwd);
	const result: AddResult = { written: [], skipped: [], dependencies: [] };
	const dependencies: string[] = [];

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
			if (existsSync(target)) {
				const current = await readFile(target, 'utf8');
				if (current === content) continue;
				if (!options.overwrite) {
					result.skipped.push(shown);
					continue;
				}
			}
			await mkdir(dirname(target), { recursive: true });
			await writeFile(target, content);
			result.written.push(shown);
		}
	}

	for (const path of result.written) logger.info(`wrote    ${path}`);
	for (const item of items) {
		const style = item.files.find((file) => file.type === 'registry:style');
		if (style) await importStyle(cwd, config, item.name, style.content, logger);
	}
	for (const path of result.skipped) {
		logger.warn(`skipped  ${path} (it has changes; use --overwrite to replace it)`);
	}
	if (result.skipped.length > 0) {
		const names = options.names.join(' ');
		logger.info(`To replace them: ${cliCommand(cwd, `add ${names} --overwrite`)}`);
	}

	result.dependencies = await missingDependencies(cwd, dependencies);
	if (result.dependencies.length > 0) {
		if (options.install === false) {
			const command = installCommand(detectPackageManager(cwd), result.dependencies);
			logger.info(`Install the dependencies: ${command.join(' ')}`);
		} else {
			install(cwd, result.dependencies);
		}
	}

	for (const { name, installed, range } of await outdatedDependencies(cwd, dependencies)) {
		const command = installCommand(detectPackageManager(cwd), [`${name}@${range}`]);
		logger.warn(
			`${name} ${installed} is older than the ${range} the components are built for. Update it: ${command.join(' ')}`
		);
	}

	return result;
}
