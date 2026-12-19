import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import {
	config,
	ownFont,
	recipeUsage,
	subpathImports,
	subpathUsage,
	usage,
	viewport
} from './snippets';
import { flagsCss, flagsHtml } from '../theming/snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks('init'),
		block(viewport, 'svelte'),
		block(flagsHtml, 'svelte'),
		block(flagsCss, 'css'),
		...cliBlocks('init --no-font'),
		...cliBlocks('add button dialog select'),
		block(usage),
		block(recipeUsage),
		block(config),
		block(ownFont, 'css'),
		block(subpathImports),
		block(subpathUsage)
	])
});
