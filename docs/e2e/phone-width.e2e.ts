import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { applyFlags, flagSets, type FlagSet } from './theme-flags';

// No docs page is wider than a phone. At 390px, in the touch density, neither the document nor
// the reading pane (the shell's only scroller) may scroll sideways, and no demo may spill out of
// its frame: a part that does not fit a phone's column pushes the whole page sideways, and the
// prose under it is cut at the left as it scrolls.
//
// The pages are the sitemap's: the guides, and a page for each component of the registry, read
// off the built registry, so a new component is covered the day it lands. Each page is measured
// under every set of theme flags too: a pill or a squircle must not widen a part.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

test.use(phone);

const registryDir = join(import.meta.dirname, '..', 'static', 'r');
const components = readdirSync(registryDir)
	.filter((file) => file.endsWith('.json') && file !== 'index.json')
	.map((file) => JSON.parse(readFileSync(join(registryDir, file), 'utf8')))
	.filter((item) => item.type === 'registry:ui' && !item.internal)
	.map((item) => item.name as string)
	.sort();

const pages = [
	'/',
	'/docs/installation',
	'/docs/theming',
	'/docs/touch',
	'/docs/labels',
	...components.map((name) => `/docs/components/${name}`)
];

/** Runs in the page: what is wider than its room, with the widest elements inside it. */
function measure() {
	const describe = (element: Element) => {
		let text = element.tagName.toLowerCase();
		const role = element.getAttribute('role');
		if (role) text += `[role=${role}]`;
		const label = element.getAttribute('aria-label');
		if (label) text += `[aria-label="${label.slice(0, 30)}"]`;
		const cls = element.getAttribute('class');
		if (cls) text += `.${cls.trim().split(/\s+/).slice(0, 4).join('.')}`;
		return text;
	};
	// Whether a box between the element and the root clips or scrolls it, so it pushes nothing.
	const contained = (element: Element, root: Element) => {
		for (let node = element.parentElement; node && node !== root; node = node.parentElement) {
			if (getComputedStyle(node).overflowX !== 'visible') return true;
		}
		return false;
	};
	const culprits = (root: Element) => {
		const { right } = root.getBoundingClientRect();
		return [...root.querySelectorAll('*')]
			.filter((element) => element.getBoundingClientRect().right > right + 1)
			.filter((element) => !contained(element, root))
			.filter((element) => element.checkVisibility())
			.slice(0, 3)
			.map(describe);
	};

	const problems: string[] = [];
	const html = document.documentElement;
	if (html.scrollWidth > innerWidth) problems.push(`document: ${html.scrollWidth}px`);
	const pane = document.getElementById('main-scroll');
	if (pane && pane.scrollWidth > pane.clientWidth + 1) {
		problems.push(
			`pane: ${pane.scrollWidth}px in ${pane.clientWidth}px, ${culprits(pane).join(' | ')}`
		);
	}
	// A demo's frame clips, so what spills out of it is cut instead of pushing the page; still
	// a part that does not fit.
	for (const frame of document.querySelectorAll('main .doc-block')) {
		// A block of code scrolls inside itself, so its long lines do not count here.
		if (frame.scrollWidth > frame.clientWidth + 1) {
			problems.push(
				`demo: ${frame.scrollWidth}px in ${frame.clientWidth}px, ${culprits(frame).join(' | ')}`
			);
		}
	}
	return problems;
}

test('the pages cover the guides and every component', async ({ request }) => {
	const sitemap = await (await request.get('/sitemap.xml')).text();
	const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(match) => new URL(match[1]).pathname
	);
	expect(pages.toSorted()).toEqual(listed.toSorted());
});

for (const path of pages) {
	test(`${path} fits a phone, its demos inside their frames`, async ({ page }) => {
		// A page of many demos is slow to compile on the dev server's first visit.
		test.setTimeout(90_000);
		await visit(page, path);
		const problems: string[] = [];
		for (const flags of Object.keys(flagSets) as FlagSet[]) {
			await applyFlags(page, flags);
			problems.push(...(await page.evaluate(measure)).map((problem) => `[${flags}] ${problem}`));
		}
		expect(problems).toEqual([]);
	});
}

async function visit(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main').first().waitFor();
	await page.waitForLoadState('networkidle');
	// Every deferred block laid out: one skipped off screen has no width to measure.
	await page.addStyleTag({ content: '* { content-visibility: visible !important; }' });
	await page.waitForTimeout(100);
}
