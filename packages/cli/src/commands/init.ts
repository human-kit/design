import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
	CONFIG_FILE,
	DEFAULT_CONFIG,
	findCssFile,
	readConfig,
	SUBPATH_ALIASES,
	subpathLibDir,
	writeConfig
} from '../config.ts';
import type { Config, Logger } from '../types.ts';
import { add } from './add.ts';

export type InitOptions = {
	cwd: string;
	css?: string;
	registry?: string;
	install?: boolean;
	logger: Logger;
};

/** Writes human-kit.json, then adds the utils and the theme. */
export async function init(options: InitOptions) {
	const { cwd, logger } = options;
	let config = await readConfig(cwd);

	if (config) {
		logger.info(`${CONFIG_FILE} exists. The command uses it.`);
		if (options.registry) config.registry = options.registry;
	} else {
		const css = options.css ?? findCssFile(cwd) ?? DEFAULT_CONFIG.css;
		config = {
			...DEFAULT_CONFIG,
			css,
			registry: options.registry ?? DEFAULT_CONFIG.registry,
			// SvelteKit 3 imports `src/lib` as `#lib`, from the `imports` of package.json.
			aliases: subpathLibDir(cwd) ? { ...SUBPATH_ALIASES } : { ...DEFAULT_CONFIG.aliases }
		} satisfies Config;
		if (!existsSync(join(cwd, config.css))) {
			throw new Error(`${config.css} does not exist. Give the CSS file with --css <path>.`);
		}
		await writeConfig(cwd, config);
		logger.info(`wrote    ${CONFIG_FILE} (css: ${config.css}, aliases: ${config.aliases.lib})`);
	}

	return add({ cwd, config, names: ['utils', 'theme'], install: options.install, logger });
}
