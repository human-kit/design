import { expect, test, type Page } from '@playwright/test';

// Folding the sidebar eased its width and snapped everything inside: the names and the brand
// went in the first frame, the button jumped from the end of the head to its middle (99px), and
// the rows under a group's heading jumped up by its height (26px), all before the column had
// moved. The names and the heading now fade, the heading closes its row, and the button rides
// the edge in, in step with the width. Every frame of a fold is read.

type Frame = { width: number; button: number; row: number; label: number };

async function fold(page: Page) {
	await page.goto('/docs/components/sidebar');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const sidebar = page.locator('article .doc-block aside').first();
	await sidebar.scrollIntoViewIfNeeded();
	await sidebar.evaluate((aside) => {
		const frames: Frame[] = [];
		(window as unknown as { foldFrames: Frame[] }).foldFrames = frames;
		const button = aside.querySelector('button')!;
		// The row under the "Laboratory" heading, and the name of the first row.
		const row = aside.querySelector('a[href="#cultures"]')!;
		const label = aside.querySelector('a[href="#inbox"] span')!;
		const start = performance.now();
		const sample = () => {
			frames.push({
				width: aside.getBoundingClientRect().width,
				button: button.getBoundingClientRect().x - aside.getBoundingClientRect().x,
				row: row.getBoundingClientRect().y,
				label: Number(getComputedStyle(label).opacity)
			});
			if (performance.now() - start < 500) requestAnimationFrame(sample);
		};
		sample();
	});
	await sidebar.getByRole('button', { name: 'Collapse the sidebar' }).click();
	await page.waitForTimeout(650);
	return page.evaluate(() => (window as unknown as { foldFrames: Frame[] }).foldFrames);
}

/** The largest step between two frames, as a share of the whole way. */
function largestStep(values: number[]) {
	const way = Math.abs(values[values.length - 1] - values[0]);
	const steps = values.slice(1).map((value, index) => Math.abs(value - values[index]));
	return Math.max(...steps) / way;
}

test('folding the sidebar moves its button and rows with the width, not at once', async ({
	page
}) => {
	const frames = await fold(page);
	const last = frames[frames.length - 1];
	expect(last.width).toBeLessThan(60);

	// The button goes one way, from the end of the head to the rail, and in no single step.
	const button = frames.map((frame) => frame.button);
	expect(button[0] - last.button).toBeGreaterThan(50);
	for (let index = 1; index < button.length; index++) {
		expect(button[index], `frame ${index} went back`).toBeLessThan(button[index - 1] + 0.5);
	}
	expect(largestStep(button)).toBeLessThan(0.6);

	// The row under the heading rises as the heading closes.
	const row = frames.map((frame) => frame.row);
	expect(row[0] - last.row).toBeGreaterThan(15);
	expect(largestStep(row)).toBeLessThan(0.6);

	// The names fade: still half there once the column has begun to narrow.
	const moving = frames.find((frame) => frame.width < frames[0].width - 1)!;
	expect(moving.label).toBeGreaterThan(0.3);
	expect(last.label).toBe(0);
});

test('with reduced motion the sidebar folds at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const frames = await fold(page);
	const widths = new Set(frames.map((frame) => Math.round(frame.width)));
	expect(widths.size).toBe(2);
	const rows = new Set(frames.map((frame) => Math.round(frame.row)));
	expect(rows.size).toBe(2);
});

// The rail holds the icons in its middle and nothing to scroll sideways: the names and counts,
// faded but still laid out, are cut at each row's edge. On a phone a row keeps more room at its
// sides than the rail has, and its icon stood 9px off the middle.
for (const phone of [false, true]) {
	test.describe(phone ? 'phone' : 'desktop', () => {
		if (phone) test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

		test('the folded rail centres its icons and does not scroll sideways', async ({ page }) => {
			await fold(page);
			const rail = await page
				.locator('article .doc-block aside')
				.first()
				.evaluate((aside) => {
					const inner = aside.getBoundingClientRect();
					const middle =
						inner.x + (inner.width - parseFloat(getComputedStyle(aside).borderRightWidth)) / 2;
					const scroller = aside.children[1];
					return {
						off: [...aside.querySelectorAll('a svg')].map((icon) => {
							const box = icon.getBoundingClientRect();
							return Math.abs(box.x + box.width / 2 - middle);
						}),
						sideways: scroller.scrollWidth - scroller.clientWidth,
						stop: scroller.hasAttribute('tabindex')
					};
				});
			expect(rail.off.length).toBeGreaterThan(3);
			expect(Math.max(...rail.off)).toBeLessThan(1);
			expect(rail.sideways).toBeLessThanOrEqual(0);
			expect(rail.stop).toBe(false);
		});
	});
}
