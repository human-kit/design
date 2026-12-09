import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import { config, subpathUsage, usage } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks('init'),
		...cliBlocks('add button dialog select'),
		block(usage),
		block(config),
		block(subpathUsage)
	])
});
