import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import {
	addLibFallbacks,
	CONFIG_FILE,
	DEFAULT_CONFIG,
	findCssFile,
	readConfig,
	SUBPATH_ALIASES,
	subpathLibDir,
	writeConfig
} from '../config.ts';
import { FONT_FILE, removeStyleImport, stripFontImports, THEME_FILE } from '../css.ts';
import { detectPackageManager } from '../install.ts';
import { resolveItems } from '../registry.ts';
import type { Config, Logger } from '../types.ts';
import { add } from './add.ts';

export type InitOptions = {
	cwd: string;
	css?: string;
	registry?: string;
	/** Adds the Geist faces (true) or leaves them out (false). Unset keeps the config's choice. */
	font?: boolean;
	install?: boolean;
	logger: Logger;
};

const FONT_PACKAGES = ['@fontsource-variable/geist', '@fontsource-variable/geist-mono'];

const shown = (cwd: string, path: string) => relative(cwd, path).replaceAll('\\', '/');

/**
 * Up to 0.2.x the theme file imported the Geist faces itself. Those two lines now live in their
 * own file: they are taken out of the theme, and nothing else in it changes.
 */
async function moveFontOutOfTheme(cwd: string, config: Config, logger: Logger) {
	const path = join(dirname(join(cwd, config.css)), THEME_FILE);
	if (!existsSync(path)) return;
	const current = await readFile(path, 'utf8');
	const stripped = stripFontImports(current);
	if (stripped === current) return;
	await writeFile(path, stripped);
	const where = config.font === false ? 'left out (font: false)' : `now in ${FONT_FILE}`;
	logger.info(`edited   ${shown(cwd, path)}: took out the imports of the Geist faces, ${where}`);
}

/** Takes the font out of a project that had it: the import, and the file if it is unchanged. */
async function removeFont(cwd: string, config: Config, logger: Logger) {
	const cssPath = join(cwd, config.css);
	if (existsSync(cssPath)) {
		const current = await readFile(cssPath, 'utf8');
		const { css, removed } = removeStyleImport(current, FONT_FILE);
		if (removed) {
			await writeFile(cssPath, css);
			logger.info(`edited   ${config.css}: removed @import './${FONT_FILE}';`);
		}
		// An older version moved the theme's imports into the app's CSS: they still load the faces.
		for (const name of FONT_PACKAGES) {
			if (new RegExp(`^@import\\s+['"]${name}['"]`, 'm').test(css)) {
				logger.warn(`${config.css} still imports ${name}: remove that line to leave the font out.`);
			}
		}
	}

	const fontPath = join(dirname(cssPath), FONT_FILE);
	if (existsSync(fontPath)) {
		const [item] = await resolveItems(config.registry, ['font'], cwd);
		const current = await readFile(fontPath, 'utf8');
		if (item && current === item.files[0]?.content) {
			await rm(fontPath);
			logger.info(`removed  ${shown(cwd, fontPath)}`);
		} else {
			logger.warn(
				`${shown(cwd, fontPath)} has changes, thus it stays: delete it if you do not use it.`
			);
		}
	}

	const pkgPath = join(cwd, 'package.json');
	if (existsSync(pkgPath)) {
		const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
		const deps = { ...pkg.dependencies, ...pkg.devDependencies };
		const installed = FONT_PACKAGES.filter((name) => name in deps);
		if (installed.length > 0) {
			const manager = detectPackageManager(cwd);
			const verb = manager === 'npm' ? 'uninstall' : 'remove';
			logger.info(
				`The font packages are no longer used: ${manager} ${verb} ${installed.join(' ')}`
			);
		}
	}
}

/** Writes human-kit.json, then adds the utils, the theme and, unless left out, the font. */
export async function init(options: InitOptions) {
	const { cwd, logger } = options;
	let config = await readConfig(cwd);

	if (config) {
		logger.info(`${CONFIG_FILE} exists. The command uses it.`);
		if (options.registry) config.registry = options.registry;
		if (options.font !== undefined && options.font !== (config.font ?? true)) {
			config.font = options.font;
			// The registry given on the command line is for this run only; the file keeps its own.
			const saved = (await readConfig(cwd))!;
			await writeConfig(cwd, { ...saved, font: options.font });
			logger.info(`edited   ${CONFIG_FILE}: "font": ${options.font}`);
		}
	} else {
		const css = options.css ?? findCssFile(cwd) ?? DEFAULT_CONFIG.css;
		config = {
			$schema: DEFAULT_CONFIG.$schema,
			registry: options.registry ?? DEFAULT_CONFIG.registry,
			css,
			font: options.font ?? true,
			// SvelteKit 3 imports `src/lib` as `#lib`, from the `imports` of package.json.
			aliases: subpathLibDir(cwd) ? { ...SUBPATH_ALIASES } : { ...DEFAULT_CONFIG.aliases }
		} satisfies Config;
		if (!existsSync(join(cwd, config.css))) {
			throw new Error(`${config.css} does not exist. Give the CSS file with --css <path>.`);
		}
		await writeConfig(cwd, config);
		const font = config.font ? '' : ', font: off';
		logger.info(
			`wrote    ${CONFIG_FILE} (css: ${config.css}, aliases: ${config.aliases.lib}${font})`
		);
	}

	if (config.aliases.lib.startsWith('#') && addLibFallbacks(cwd)) {
		logger.info(
			'edited   package.json: "#lib/*" also finds a folder\'s index and a file without extension, for TypeScript'
		);
	}

	await moveFontOutOfTheme(cwd, config, logger);
	const withFont = config.font ?? true;
	if (!withFont) await removeFont(cwd, config, logger);

	const names = withFont ? ['utils', 'theme', 'font'] : ['utils', 'theme'];
	return add({ cwd, config, names, install: options.install, logger });
}
