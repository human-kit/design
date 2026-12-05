import { HUES, primaryToken } from '$lib/landing/hues';
import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import type { PageServerLoad } from './$types';

// The code blocks of the page, coloured here: the token in each hue the swatches can pick.
export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		...cliBlocks('init'),
		...cliBlocks('add button dialog select'),
		...HUES.map(({ hue }) => block(primaryToken(hue), 'css'))
	])
});
