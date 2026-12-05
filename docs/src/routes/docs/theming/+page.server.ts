import { block, highlightBlocks } from '$lib/server/highlight';
import { override } from './snippets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ highlighted: highlightBlocks([block(override)]) });
