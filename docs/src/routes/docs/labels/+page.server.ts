import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import { add, layout, prop, reactive } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks(add),
		block(layout, 'svelte'),
		block(reactive, 'svelte'),
		block(prop, 'svelte')
	])
});
