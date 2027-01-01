import { error } from '@sveltejs/kit';
import { docOf } from '$lib/content';
import { demosOf } from '$lib/demos';
import { playgroundOf } from '$lib/playgrounds';
import { removed } from '$lib/removed';
import { components } from '$lib/registry';
import type { EntryGenerator, PageLoad } from './$types';

// With the pages of removed components, which redirect (see the server load).
export const entries: EntryGenerator = () =>
	[...components.map(({ name }) => name), ...removed].map((name) => ({ name }));

// The page's own modules only: its demos, its content and its playground. The load runs on the
// server for the prerendered HTML, and again on the client before hydration (and on a hover over
// a link, as a preload), thus the page is drawn whole every time, with no loading state. `data`
// is the server load's: the coloured HTML of the blocks visible at first paint.
export const load: PageLoad = async ({ params, data }) => {
	const entry = components.find(({ name }) => name === params.name);
	if (!entry) error(404, `No component "${params.name}".`);
	const [demos, doc, playground] = await Promise.all([
		demosOf(entry.name),
		docOf(entry.name),
		playgroundOf(entry.name)
	]);
	return { ...data, entry, demos, doc, playground };
};
