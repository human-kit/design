import { block, highlightBlocks } from '$lib/server/highlight';
import { flagsCss, flagsHtml, flagsSubtree, override } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		block(override),
		block(flagsHtml, 'svelte'),
		block(flagsCss, 'css'),
		block(flagsSubtree, 'svelte')
	])
});
