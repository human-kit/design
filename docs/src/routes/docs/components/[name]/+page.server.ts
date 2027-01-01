import { redirect } from '@sveltejs/kit';
import { docOf } from '$lib/content';
import { block, cliBlocks, highlightBlocks } from '$lib/server/highlight';
import type { PageServerLoad } from './$types';

// The blocks visible at first paint, coloured here: the install command and the usage. On a
// client navigation this runs as the page's data request, so the browser never needs Shiki for
// them. The code panels of the demos colour themselves in the browser when they open.
export const load: PageServerLoad = async ({ params }) => {
	// A removed component's page leads to what took its place.
	if (params.name === 'nav-list') redirect(308, '/docs/components/sidebar');

	const doc = await docOf(params.name);
	return {
		highlighted: highlightBlocks([
			...cliBlocks(`add ${params.name}`),
			...(doc.usage ? [block(doc.usage)] : [])
		])
	};
};
