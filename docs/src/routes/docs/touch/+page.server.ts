import { block, highlightBlocks } from '$lib/server/highlight';
import { force, keyboard, own, step, viewport, virtual } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	highlighted: highlightBlocks([
		block(force, 'svelte'),
		block(viewport, 'svelte'),
		block(keyboard, 'svelte'),
		block(step, 'css'),
		block(own, 'svelte'),
		block(virtual, 'svelte')
	])
});
