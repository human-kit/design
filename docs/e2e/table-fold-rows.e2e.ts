import { expect, test, type Page } from '@playwright/test';

// The rows under a row that opens (the embryos of a cycle, the rows of a group) came and went in
// one frame: the table grew or shrank by 96px while only the chevron turned. A `<tr>` has no
// height to ease, so the rows around them do the moving: the ones below slide to their place over
// the new rows, which fade in (or over a fading copy of the ones that left), and the frame eases
// its height. The frame's height and the next row's place are read on every frame.

type Frame = { height: number; next: number };

async function toggle(page: Page) {
	const button = page.getByRole('button', { name: 'Embryos of IVF-318' });
	await button.evaluate((node) => {
		const frame = node.closest<HTMLElement>('[data-table-frame]')!;
		const frames: Frame[] = [];
		(window as unknown as { foldFrames: Frame[] }).foldFrames = frames;
		const start = performance.now();
		const sample = () => {
			const next = [...frame.querySelectorAll('table:not([data-fold-ghost]) tbody tr')].find(
				(row) => row.textContent?.includes('IVF-322')
			)!;
			frames.push({
				height: frame.getBoundingClientRect().height,
				next: next.getBoundingClientRect().top - frame.getBoundingClientRect().top
			});
			if (performance.now() - start < 500) requestAnimationFrame(sample);
		};
		sample();
		// Pressed from inside: a press sent over the wire can land after the frames are read.
		(node as HTMLElement).click();
	});
	await page.waitForTimeout(650);
	return page.evaluate(() => (window as unknown as { foldFrames: Frame[] }).foldFrames);
}

/** Frames strictly between the two ends, and the largest single step as a share of the way. */
function eased(values: number[]) {
	const from = values[0];
	const to = values[values.length - 1];
	const way = Math.abs(to - from);
	const steps = values.slice(1).map((value, index) => Math.abs(value - values[index]));
	return {
		way,
		between: values.filter(
			(value) => Math.min(from, to) + 2 < value && value < Math.max(from, to) - 2
		).length,
		largest: Math.max(...steps) / way
	};
}

async function open(page: Page) {
	await page.goto('/docs/components/table');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	await page.getByRole('button', { name: 'Embryos of IVF-318' }).scrollIntoViewIfNeeded();
}

test('rows folding under a table row ease the table, closing and opening', async ({ page }) => {
	await open(page);
	for (const step of ['close', 'open']) {
		const frames = await toggle(page);
		for (const [name, values] of [
			['frame height', frames.map((frame) => frame.height)],
			['next row', frames.map((frame) => frame.next)]
		] as const) {
			const motion = eased(values);
			expect(motion.way, `${step}: ${name} changes`).toBeGreaterThan(60);
			expect(motion.between, `${step}: ${name} has frames on the way`).toBeGreaterThanOrEqual(4);
			expect(motion.largest, `${step}: ${name} takes no half of the way at once`).toBeLessThan(0.4);
		}
	}
	// The copy of the rows that left is gone once it has faded.
	await expect(page.locator('table[data-fold-ghost]')).toHaveCount(0);
});

test('with reduced motion the rows fold at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	const frames = await toggle(page);
	expect(eased(frames.map((frame) => frame.height)).between).toBe(0);
	await expect(page.locator('table[data-fold-ghost]')).toHaveCount(0);
});

test('a wide table stays where it was scrolled while its rows fold', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page);
	const button = page.getByRole('button', { name: 'Embryos of IVF-318' });
	const places = await button.evaluate(async (node) => {
		const frame = node.closest<HTMLElement>('[data-table-frame]')!;
		frame.scrollLeft = 30;
		const seen: number[] = [];
		const start = performance.now();
		(node as HTMLElement).click();
		await new Promise<void>((done) => {
			const sample = () => {
				seen.push(Math.round(frame.scrollLeft));
				if (performance.now() - start < 350) requestAnimationFrame(sample);
				else done();
			};
			requestAnimationFrame(sample);
		});
		return [...new Set(seen)];
	});
	expect(places).toEqual([30]);
});

test('the rows of the first group fade out too', async ({ page }) => {
	await open(page);
	const header = page.getByText('Dr. Ruiz').last();
	await header.scrollIntoViewIfNeeded();
	await header.click();
	// No row above them has all the columns to measure the copy by.
	await expect(page.locator('table[data-fold-ghost] tbody tr')).toHaveCount(3);
	await expect(page.locator('table[data-fold-ghost]')).toHaveCount(0);
});
