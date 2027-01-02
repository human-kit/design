import { redirect } from '@sveltejs/kit';
import { docOf } from '$lib/content';
import { removed } from '$lib/removed';
import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import type { PageServerLoad } from './$types';

// The blocks visible at first paint, coloured here: the install command and the usage. On a
// client navigation this runs as the page's data request, so the browser never needs Shiki for
// them. The code panels of the demos colour themselves in the browser when they open.
export const load: PageServerLoad = async ({ params }) => {
	// A removed component's page leads to the index of the parts.
	if (removed.includes(params.name)) redirect(308, '/#parts');

	const doc = await docOf(params.name);
	return {
		highlighted: highlightBlocks([
			...cliBlocks(`add ${params.name}`),
			...(doc.usage ? [block(doc.usage)] : [])
		])
	};
};
