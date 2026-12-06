import { HUES, primaryToken } from '$lib/landing/hues';
import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import { usage } from './docs/installation/snippets';
import type { PageServerLoad } from './$types';

// The code blocks of the page, coloured here: the two commands, a part in use, and the token in
// each hue the swatches can pick.
export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks('init'),
		...cliBlocks('add button dialog select'),
		block(usage, 'svelte'),
		...HUES.map(({ hue }) => block(primaryToken(hue), 'css'))
	])
});
