import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import { config, ownFont, recipeUsage, subpathImports, subpathUsage, usage } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks('init'),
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
