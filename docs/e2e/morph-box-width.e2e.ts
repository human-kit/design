import { expect, test } from '@playwright/test';

// A button that turned "Save changes" into a tick and "Saved" inside a Morph went to its new
// width by way of a third: the tick grows into the row, and a box with a part growing in it was
// left to the layout, which put it at the width of the new words alone in one frame (94px to
// 47px), then let the tick push it out to 71px. On the way back it sprang to 114px, the old tick
// still in the row, and shrank to 94px. A box whose change its growing parts do not account for
// now eases from where it stood. Every frame of both changes is read: the width runs one way
// between the two sizes and never leaves them.

test('a morphing button eases straight to its new width as its label and icon change', async ({
	page
}) => {
	await page.goto('/docs/components/morph');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const button = page.locator('article .doc-block').getByRole('button', { name: 'Save changes' });
	await button.scrollIntoViewIfNeeded();
	// The layout's width, not the painted box: a press also scales the button while it morphs.
	const idle = await button.evaluate((node) => parseFloat(getComputedStyle(node).width));

	await button.evaluate((node) => {
		const widths: number[] = [];
		(window as unknown as { morphWidths: number[] }).morphWidths = widths;
		const start = performance.now();
		const cuts = new Set<string>();
		(window as unknown as { morphCuts: Set<string> }).morphCuts = cuts;
		const sample = () => {
			const style = getComputedStyle(node);
			widths.push(parseFloat(style.width));
			if (style.overflow === 'clip') cuts.add(style.overflowClipMargin);
			// Saving for 900ms, saved for 1800ms, then idle again and its morph.
			if (performance.now() - start < 3400) requestAnimationFrame(sample);
		};
		sample();
	});
	await button.click();
	await page.waitForTimeout(3600);
	const widths = await page.evaluate(
		() => (window as unknown as { morphWidths: number[] }).morphWidths
	);

	// While the box grows under words wider than it, they are cut at its content edge, so its own
	// room stays beside them: cut at the border, "Save changes" ran into the button's edge.
	const cuts = await page.evaluate(() => [
		...(window as unknown as { morphCuts: Set<string> }).morphCuts
	]);
	expect(cuts).toEqual(['content-box']);

	const saved = Math.min(...widths.slice(Math.floor(widths.length / 2)));
	expect(idle - saved, 'the two labels are of one width').toBeGreaterThan(10);
	// Never narrower than the saved button, never wider than the idle one.
	expect(Math.min(...widths)).toBeGreaterThan(saved - 1);
	expect(Math.max(...widths)).toBeLessThan(idle + 1);
	// One way down, then one way up: no frame goes back on the one before.
	const turn = widths.lastIndexOf(Math.min(...widths));
	for (let index = 1; index < widths.length; index++) {
		const delta = widths[index] - widths[index - 1];
		if (index <= turn) expect(delta, `frame ${index} grew on the way down`).toBeLessThan(0.5);
		else expect(delta, `frame ${index} shrank on the way up`).toBeGreaterThan(-0.5);
	}
	// And no frame takes most of the way at once.
	const jumps = widths.slice(1).map((width, index) => Math.abs(width - widths[index]));
	expect(Math.max(...jumps)).toBeLessThan((idle - saved) / 2);
});

// The sizes Morph reads are written back as `width`: read off a scaled box, as a pressed button's
// is, the morph ran to the shrunk width and jumped to the real one as it ended.
test('a morph of a scaled button runs between its layout widths', async ({ page }) => {
	await page.goto('/docs/components/morph');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const button = page.locator('article .doc-block').getByRole('button', { name: 'Save changes' });
	await button.scrollIntoViewIfNeeded();

	const { idle, widths } = await button.evaluate(async (node: HTMLElement) => {
		node.style.transition = 'none';
		node.style.scale = '0.9';
		const width = () => parseFloat(getComputedStyle(node).width);
		const idle = width();
		const widths: number[] = [];
		// A click of no pointer, so nothing presses it: the saving, then the saved look.
		node.click();
		const start = performance.now();
		await new Promise<void>((done) => {
			const sample = () => {
				widths.push(width());
				if (performance.now() - start < 2000) requestAnimationFrame(sample);
				else done();
			};
			requestAnimationFrame(sample);
		});
		return { idle, widths };
	});

	// The saved button is at rest by now: no frame on the way to it went past it.
	const saved = widths[widths.length - 1];
	expect(idle - saved, 'the two labels are of one width').toBeGreaterThan(10);
	expect(Math.min(...widths)).toBeGreaterThan(saved - 1);
	expect(Math.max(...widths)).toBeLessThan(idle + 1);
});
