import { expect, test, type Page } from '@playwright/test';

// A month with one week more or less than the last one changed the calendar's height in one
// frame: what sat under it jumped a row (30px, 34px on touch) while the days slid in. The motion
// meant to ease it, but read the height it eased from after the new month was drawn, so both
// ends were the same. Each case steps through a year and records the calendar's height on every
// frame: wherever a step changes it, the height passes through the values in between.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page) {
	await page.goto('/docs/components/calendar');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
}

/** Steps a month forward and returns the calendar's height on every frame for 450ms. */
async function step(page: Page) {
	const next = page.locator('article .doc-block').getByRole('button', { name: 'Next month' });
	await next.first().evaluate((button) => {
		const root = button.closest('[role="group"]')!;
		const heights: number[] = [];
		(window as unknown as { monthHeights: number[] }).monthHeights = heights;
		const start = performance.now();
		const sample = () => {
			heights.push(root.getBoundingClientRect().height);
			if (performance.now() - start < 450) requestAnimationFrame(sample);
		};
		sample();
	});
	await next.first().click();
	await page.waitForTimeout(550);
	return page.evaluate(() => (window as unknown as { monthHeights: number[] }).monthHeights);
}

/** The steps of a year that changed the calendar's height, each as its frames. */
async function changes(page: Page) {
	const found: number[][] = [];
	for (let month = 0; month < 12; month++) {
		const heights = await step(page);
		if (Math.abs(heights[heights.length - 1] - heights[0]) > 10) found.push(heights);
	}
	expect(found.length, 'no month of the year changed the height').toBeGreaterThan(0);
	return found;
}

for (const touch of [false, true]) {
	test.describe(touch ? 'on a phone' : 'under a mouse', () => {
		if (touch) test.use(phone);

		test('the calendar eases to the height of a month with another count of weeks', async ({
			page
		}) => {
			await load(page);
			for (const heights of await changes(page)) {
				const from = heights[0];
				const to = heights[heights.length - 1];
				const between = heights.filter(
					(height) => Math.min(from, to) + 2 < height && height < Math.max(from, to) - 2
				);
				expect(between.length, `${from} to ${to} in one step`).toBeGreaterThanOrEqual(3);
				// No frame takes more than half of the way: the strong ease-out starts fast, not at once.
				const jumps = heights.slice(1).map((height, index) => Math.abs(height - heights[index]));
				expect(Math.max(...jumps)).toBeLessThan(Math.abs(to - from) / 2);
			}
		});
	});
}

test('with reduced motion the calendar takes its new height at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page);
	{
		for (const heights of await changes(page)) {
			const from = heights[0];
			const to = heights[heights.length - 1];
			const between = heights.filter(
				(height) => Math.min(from, to) + 2 < height && height < Math.max(from, to) - 2
			);
			expect(between.length).toBe(0);
		}
	}
});

// A second step while the days of the first still fade in started them over from nothing: the grid
// blinked (0.99, 0, 0.56 on three frames). It carries on from the opacity it had reached. The
// motion is slowed tenfold so the second press lands inside the first fade on any machine.
test('a month step taken during the fade carries on from where the days are', async ({ page }) => {
	await page.goto('/docs/components/calendar');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const next = page
		.locator('article .doc-block')
		.first()
		.getByRole('button', { name: 'Next month' });
	await next.scrollIntoViewIfNeeded();
	const session = await page.context().newCDPSession(page);
	await session.send('Animation.enable');
	await session.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
	await next.evaluate((button) => {
		const body = button.closest('[role="group"]')!.querySelector('tbody')!;
		const frames: number[] = [];
		(window as unknown as { dayFrames: number[] }).dayFrames = frames;
		const sample = () => {
			frames.push(Number(getComputedStyle(body).opacity));
			requestAnimationFrame(sample);
		};
		sample();
	});
	await next.click();
	await page.waitForFunction(() => {
		const seen = (window as unknown as { dayFrames: number[] }).dayFrames;
		const last = seen[seen.length - 1];
		return seen.some((value) => value < 0.3) && last > 0.5 && last < 0.95;
	});
	const before = await page.evaluate(
		() => (window as unknown as { dayFrames: number[] }).dayFrames.length
	);
	await next.click();
	await page.waitForTimeout(300);
	const after = (
		await page.evaluate(() => (window as unknown as { dayFrames: number[] }).dayFrames)
	).slice(before);
	expect(after.length).toBeGreaterThan(3);
	expect(Math.min(...after)).toBeGreaterThan(0.45);
});

// Inside a date picker the height was read while the popover still grew from 98%, so the first
// step between two months of the same size dipped the calendar by 4px and grew it back.
test('the first step in a date picker leaves a height that does not change alone', async ({
	page
}) => {
	await page.goto('/docs/components/date-picker');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	await page.locator('article .doc-block button[aria-haspopup]').first().click();
	const panel = page.getByRole('dialog').last();
	await expect(panel).not.toHaveAttribute('data-entering');
	const heights = await panel
		.getByRole('button', { name: 'Previous month' })
		.evaluate(async (button) => {
			const root = button.closest<HTMLElement>('[role="dialog"]')!;
			const seen = [root.offsetHeight];
			const start = performance.now();
			(button as HTMLElement).click();
			await new Promise<void>((done) => {
				const sample = () => {
					seen.push(root.offsetHeight);
					if (performance.now() - start < 350) requestAnimationFrame(sample);
					else done();
				};
				requestAnimationFrame(sample);
			});
			return seen;
		});
	// Whatever the two months measure, no frame stands outside them.
	const ends = [heights[0], heights[heights.length - 1]];
	expect(Math.min(...heights)).toBeGreaterThanOrEqual(Math.min(...ends) - 1);
	expect(Math.max(...heights)).toBeLessThanOrEqual(Math.max(...ends) + 1);
});

// The box's border is a shadow: a cut on the box while it grew took the line at its bottom away.
// Nothing cuts it, so the new last week keeps out of sight until the box reaches it.
test('the box keeps its bottom border while it grows, and no day shows past it', async ({
	page
}) => {
	await load(page);
	const next = page.locator('article .doc-block').getByRole('button', { name: 'Next month' });
	const seen = await next.first().evaluate(async (button) => {
		const root = button.closest<HTMLElement>('[role="group"]')!;
		for (let month = 0; month < 12; month++) {
			(button as HTMLElement).click();
			await new Promise((done) => requestAnimationFrame(done));
			const running = root.getAnimations({ subtree: true });
			for (const animation of running) animation.pause();
			if (running.some((animation) => animation.id === 'calendar-week')) {
				const frames = [];
				for (let time = 0; time < 220; time += 10) {
					for (const animation of running) animation.currentTime = time;
					const box = root.getBoundingClientRect().bottom;
					const { clipPath, overflowY } = getComputedStyle(root);
					// How far the lowest number in sight reaches past the box.
					let past = -Infinity;
					for (const day of root.querySelectorAll('tbody *')) {
						if (day.childElementCount > 0 || !day.textContent?.trim()) continue;
						if (getComputedStyle(day).visibility === 'hidden') continue;
						const words = document.createRange();
						words.selectNodeContents(day);
						past = Math.max(past, words.getBoundingClientRect().bottom - box);
					}
					frames.push({ cut: clipPath + overflowY, past });
				}
				return frames;
			}
			for (const animation of running) animation.finish();
			await new Promise((done) => setTimeout(done, 30));
		}
		return [];
	});
	expect(seen.length, 'no month of the year gained a week').toBeGreaterThan(0);
	for (const { cut, past } of seen) {
		expect(cut).toBe('nonevisible');
		expect(past).toBeLessThanOrEqual(0);
	}
});
