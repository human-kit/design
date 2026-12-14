import { expect, test, type Page } from '@playwright/test';

// A code frame's copy button has a row of its own: laid over the code, it covered the end of the
// first line, and on a phone a word of it. The test reads the first line of every frame on a page
// as text, with a Range over its text nodes, and checks the button's box against the line's boxes,
// on a phone and on a desktop, in the compact and the touch density.

const viewports = {
	phone: { width: 390, height: 844 },
	desktop: { width: 1280, height: 900 }
};

/** Pages with code frames; `open` shows the frames that are folded until a click. */
const pages: { path: string; open?: (page: Page) => Promise<void> }[] = [
	{ path: '/docs/touch' },
	{ path: '/docs/installation' },
	{ path: '/docs/labels' },
	{
		path: '/docs/components/button',
		open: async (page) => {
			// The playground's code, folded under the preview until its toggle opens it.
			const toggle = page.getByRole('button', { name: 'Code', exact: true }).first();
			await expect(async () => {
				await toggle.click();
				await expect(toggle).toHaveAttribute('aria-expanded', 'true', { timeout: 1000 });
			}).toPass();
			// The row opens on a transition: measured before it ends, the line is still moving.
			await page.waitForTimeout(400);
		}
	},
	{ path: '/lab/code' },
	{ path: '/lab/live-code' }
];

type Box = { left: number; top: number; right: number; bottom: number };
type Overlap = { frame: number; button: Box; line: Box[]; text: string };

/** Runs in the page: each frame whose copy button meets a box of its code's first line. */
function overlaps(): { frames: number; overlaps: Overlap[] } {
	const plain = (rect: DOMRect): Box => ({
		left: rect.left,
		top: rect.top,
		right: rect.right,
		bottom: rect.bottom
	});
	const meet = (a: Box, b: Box) =>
		a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

	const found: Overlap[] = [];
	// A folded panel of code is inert, and shows nothing.
	const bars = [...document.querySelectorAll('[data-code-bar]')].filter(
		(bar) => bar.checkVisibility() && !bar.closest('[inert]')
	);
	bars.forEach((bar, frame) => {
		const button = bar.querySelector('button');
		const code = bar.nextElementSibling;
		if (!button || !code) throw new Error(`Frame ${frame} has no button or no code.`);

		// Every piece of text of the code, as the boxes a Range gives it, one per line it spans.
		const pieces: { rect: DOMRect; text: string }[] = [];
		const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const range = document.createRange();
			range.selectNodeContents(node);
			for (const rect of range.getClientRects()) {
				if (rect.width > 0 && rect.height > 0) {
					pieces.push({ rect, text: node.textContent ?? '' });
				}
			}
		}
		// Inputs of the live code panel hold a line's text too.
		for (const input of code.querySelectorAll('input')) {
			pieces.push({ rect: input.getBoundingClientRect(), text: input.value });
		}
		if (!pieces.length) throw new Error(`Frame ${frame} shows no code.`);

		const top = Math.min(...pieces.map(({ rect }) => rect.top));
		const first = pieces.filter(({ rect }) => rect.top < top + 2);
		const box = plain(button.getBoundingClientRect());
		if (first.some(({ rect }) => meet(box, plain(rect)))) {
			found.push({
				frame,
				button: box,
				line: first.map(({ rect }) => plain(rect)),
				text: first.map(({ text }) => text).join('')
			});
		}
	});
	return { frames: bars.length, overlaps: found };
}

for (const [name, viewport] of Object.entries(viewports)) {
	for (const density of ['compact', 'touch'] as const) {
		test.describe(`${name}, ${density}`, () => {
			test.use({ viewport });

			for (const { path, open } of pages) {
				test(`the copy button covers no code on ${path}`, async ({ page }) => {
					// A cold dev server compiles the page on the first visit, and may reload it.
					test.setTimeout(60_000);
					await page.goto(path);
					await page.waitForLoadState('networkidle');
					await expect
						.poll(async () => (await page.evaluate(overlaps)).frames, { timeout: 20_000 })
						.toBeGreaterThan(0);
					await page.evaluate((d) => (document.documentElement.dataset.density = d), density);
					await open?.(page);

					const { frames, overlaps: found } = await page.evaluate(overlaps);
					expect(frames, 'code frames on the page').toBeGreaterThan(0);
					expect(await page.evaluate(() => document.documentElement.dataset.density)).toBe(density);
					expect(found).toEqual([]);
				});
			}
		});
	}
}
