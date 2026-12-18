import { expect, test, type Page } from '@playwright/test';

// The count of a column that gained a limit ("1" turning "1 / 2") jumped as the playground morphed
// it: the whole text changed at once while the pill was held at its old width, so the words broke
// onto a second line, the number rose by half a line, and "2" sprang in at the end. The limit is
// a part of its own now, which grows in beside the number. Each frame of the toggle is read: the
// title stays where it is, and the pill's width runs one way to its new size, overshooting nothing.

type Frame = {
	titleX: number;
	titleY: number;
	width: number;
	height: number;
	numberY: number;
	lines: number;
};

async function recordToggle(page: Page) {
	await page.evaluate(() => {
		const column = document.querySelector<HTMLElement>('[data-column-id="tests"]')!;
		const title = column.querySelector<HTMLElement>('[data-kanban-column-header] > span')!;
		const frames: Frame[] = [];
		(window as unknown as { countFrames: Frame[] }).countFrames = frames;
		const start = performance.now();
		const sample = () => {
			const chip = column.querySelector<HTMLElement>(
				'[data-kanban-column-header] > span:last-child'
			)!;
			const number = chip.firstElementChild ?? chip;
			const at = title.getBoundingClientRect();
			const box = chip.getBoundingClientRect();
			// The most lines a text of it takes: one, unless it broke at the old width. Read per text,
			// as the part growing in is scaled and sits a little off the number's line.
			let lines = 0;
			const walker = document.createTreeWalker(chip, NodeFilter.SHOW_TEXT);
			for (let text = walker.nextNode(); text; text = walker.nextNode()) {
				if (!text.textContent?.trim()) continue;
				const range = document.createRange();
				range.selectNodeContents(text);
				const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
				lines = Math.max(lines, tops.size);
			}
			frames.push({
				lines,
				titleX: at.x,
				titleY: at.y,
				width: box.width,
				height: box.height,
				numberY: number.getBoundingClientRect().y
			});
			if (performance.now() - start < 600) requestAnimationFrame(sample);
		};
		requestAnimationFrame(sample);
	});
}

async function frames(page: Page) {
	await page.waitForTimeout(700);
	return page.evaluate(() => (window as unknown as { countFrames: Frame[] }).countFrames);
}

/** Every step of `values` goes the same way, and none passes the last by more than 1px. */
function runsOneWay(values: number[]) {
	const end = values.at(-1)!;
	const up = end >= values[0];
	for (let i = 1; i < values.length; i++) {
		const step = values[i] - values[i - 1];
		if (up ? step < -0.5 : step > 0.5) return false;
		if (up ? values[i] > end + 1 : values[i] < end - 1) return false;
	}
	return true;
}

test('a limit set on a column grows its count without a jump', async ({ page }) => {
	await page.goto('/docs/components/kanban');
	const toggle = page.getByRole('button', { name: /Limit on Tests/i }).first();
	await page.locator('[data-column-id="tests"]').first().scrollIntoViewIfNeeded();
	await expect(toggle).toBeVisible();
	// Hydrated: the blocks below the fold are set to render lazily by script.
	await page
		.locator('.doc-block[style*="content-visibility"]')
		.first()
		.waitFor({ state: 'attached' });
	await toggle.click();
	await expect(
		page.locator('[data-column-id="tests"] [data-kanban-column-header]').first()
	).toContainText('/ 2');
	await page.waitForTimeout(400);

	for (const turnsOn of [false, true]) {
		await recordToggle(page);
		await toggle.click();
		const all = await frames(page);
		const widths = all.map((frame) => frame.width);

		expect(new Set(all.map((frame) => frame.titleX)).size, 'the title moved sideways').toBe(1);
		expect(new Set(all.map((frame) => frame.titleY)).size, 'the title moved up or down').toBe(1);
		expect(new Set(all.map((frame) => frame.height)).size, 'the count changed height').toBe(1);
		expect(new Set(all.map((frame) => frame.numberY)).size, 'the number rose or fell').toBe(1);
		expect(Math.max(...all.map((frame) => frame.lines)), 'the count broke a line').toBe(1);
		// It eased: more than two widths on the way, not a snap.
		expect(new Set(widths.map(Math.round)).size).toBeGreaterThan(2);
		expect(runsOneWay(widths), widths.join(' ')).toBe(true);
		expect(widths.at(-1)! > widths[0]).toBe(turnsOn);
		await page.waitForTimeout(200);
	}
});
