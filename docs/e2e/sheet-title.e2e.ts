import { expect, test } from '@playwright/test';

// A select's sheet lost its title the moment it began to close: the title was read only while
// the select was open, so the bar emptied its middle and its two sides took the room while the
// sheet was still sliding away. The title is kept until the sheet is gone. The test reads the bar
// on every frame of the exit.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

type Frame = { title: string; end: number };

for (const leave of ['Escape', 'Done'] as const) {
	test(`the sheet of a select keeps its title while it closes (${leave})`, async ({ page }) => {
		await page.goto('/lab/settings');
		await page.locator('main[data-hydrated]').waitFor();
		await page.locator('[data-family="form"]').getByRole('combobox').tap();
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		await expect(sheet.locator('[data-drawer-bar]')).toContainText('Currency');
		// Open and at rest before it leaves.
		await page.waitForTimeout(400);

		await page.evaluate(() => {
			const frames: Frame[] = [];
			(window as unknown as { sheetFrames: Frame[] }).sheetFrames = frames;
			const sample = () => {
				const bar = document.querySelector('[data-select-sheet] [data-drawer-bar]');
				if (!bar) return;
				frames.push({
					title: bar.children[1].textContent?.trim() ?? '',
					end: bar.children[2].getBoundingClientRect().width
				});
				requestAnimationFrame(sample);
			};
			sample();
		});
		if (leave === 'Escape') await page.keyboard.press('Escape');
		else await sheet.getByRole('button', { name: 'Done' }).tap();
		await expect(sheet).toHaveCount(0);

		const frames = await page.evaluate(
			() => (window as unknown as { sheetFrames: Frame[] }).sheetFrames
		);
		// The exit is 260ms long: the sheet was on screen for many frames after the close.
		expect(frames.length).toBeGreaterThan(8);
		expect(frames.filter((frame) => frame.title !== 'Currency')).toEqual([]);
		// The bar's end column keeps its width: nothing in the bar moves as the sheet leaves.
		const widths = frames.map((frame) => frame.end);
		expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
	});
}
