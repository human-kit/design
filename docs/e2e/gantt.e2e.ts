import { expect, test, type Page } from '@playwright/test';

async function load(page: Page, query = '') {
	await page.goto(`/lab/gantt${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

const bar = (page: Page, name: RegExp) => page.locator('[data-gantt-bar]', { hasText: name });

test('the server sends the rows with their bars', async ({ request }) => {
	const html = await (await request.get('/lab/gantt')).text();
	expect(html).toContain('Floor plan');
	expect(html).toContain('data-gantt-bar');
});

test('a consumer’s classes join the kit’s', async ({ page }) => {
	await load(page);
	await expect(bar(page, /Floor plan/)).toHaveClass(/lab-bar/);
	await expect(page.locator('.lab-toggle').first()).toHaveClass(/size-5/);
	await expect(page.locator('.lab-title').first()).toHaveClass(/truncate/);
});

test('a group folds its tasks away', async ({ page }) => {
	await load(page);
	const floor = page.getByRole('rowheader', { name: 'Floor plan' });
	await expect(floor).toBeVisible();
	await page.getByRole('rowheader', { name: 'Plans' }).locator('[data-gantt-toggle]').click();
	await expect(floor).toHaveCount(0);
});

test('a milestone is a square and a late line is marked', async ({ page }) => {
	await load(page);
	const milestone = page.locator('[data-gantt-bar][data-milestone]');
	const box = (await milestone.boundingBox())!;
	expect(box.width).toBeCloseTo(box.height, 0);
	await expect(page.locator('[data-gantt-link][data-broken]')).toHaveCount(1);
});

test('the arrows move a picked up task', async ({ page }) => {
	await load(page);
	const task = bar(page, /Floor plan/);
	const before = (await task.boundingBox())!.x;
	await task.focus();
	await page.keyboard.press('Space');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect.poll(async () => (await task.boundingBox())!.x).toBeGreaterThan(before);
});

test('shared rows grow where two bookings overlap', async ({ page }) => {
	await load(page, '?rows');
	const height = async (name: string) =>
		(await page.getByRole('row', { name }).boundingBox())!.height;
	expect(await height('Operating room')).toBeGreaterThan(await height('Ultrasound'));
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	expect(errors).toEqual([]);
});

test('a change of scale settles with nothing left stretched', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: /zoom out/i }).click();
	await expect(page.locator('[data-gantt-root]')).toHaveAttribute('data-scale', 'week');
	await expect(page.locator('[data-gantt-row] > [role="gridcell"]').first()).toHaveCSS(
		'transform',
		'none'
	);
});

test('a trackpad pinch zooms one scale', async ({ page }) => {
	await load(page);
	const box = (await page.locator('[data-gantt-chart]').boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.keyboard.down('Control');
	await page.mouse.wheel(0, 100);
	await page.keyboard.up('Control');
	await expect(page.locator('[data-gantt-root]')).toHaveAttribute('data-scale', 'week');
});

test('a drag moves a task and leaves no copy of it', async ({ page }) => {
	await load(page);
	const task = bar(page, /Floor plan/);
	const before = (await task.boundingBox())!;
	await page.mouse.move(before.x + 20, before.y + before.height / 2);
	await page.mouse.down();
	await page.mouse.move(before.x + 140, before.y + before.height / 2, { steps: 8 });
	await expect(page.locator('[data-lifted]')).toHaveCount(1);
	await page.mouse.up();
	await expect(page.locator('[data-lifted]')).toHaveCount(0);
	await expect.poll(async () => (await task.boundingBox())!.x).toBeGreaterThan(before.x);
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	test('the toolbar is one row, with today and the zoom behind a menu', async ({ page }) => {
		await page.goto('/lab/new/gantt');
		await page.locator('main[data-hydrated]').waitFor();
		await page.getByRole('button', { name: 'View options' }).tap();
		await page.getByRole('menuitem', { name: 'Zoom out' }).tap();
		await expect(page.locator('[data-gantt-root]')).toHaveAttribute('data-scale', 'month');
	});

	test('a held bar shows its grips, and one pulls its end', async ({ page }) => {
		await load(page, '?scale=week');
		const task = bar(page, /City permit/);
		await task.scrollIntoViewIfNeeded();
		const box = (await task.boundingBox())!;
		const cdp = await page.context().newCDPSession(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number) =>
			cdp.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: x === undefined ? [] : [{ x, y: y! }]
			});
		await send('touchStart', box.x + box.width / 2, box.y + box.height / 2);
		await page.waitForTimeout(600);
		await send('touchEnd');
		const end = task.locator('[data-gantt-resize="end"]');
		await expect(end).toHaveCSS('opacity', '1');
		const grip = (await end.boundingBox())!;
		const [x, y] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
		await send('touchStart', x, y);
		for (let step = 1; step <= 8; step++) {
			await send('touchMove', x + step * 3, y);
			await page.waitForTimeout(16);
		}
		await send('touchEnd');
		await expect.poll(async () => (await task.boundingBox())!.width).toBeGreaterThan(box.width);
	});

	test('the names fold to a rail and come back', async ({ page }) => {
		await load(page);
		const names = page.locator('[data-gantt-label-header]');
		const open = (await names.boundingBox())!.width;
		await page.getByRole('button', { name: 'Hide names' }).tap();
		await expect.poll(async () => (await names.boundingBox())!.width).toBe(48);
		await page.getByRole('button', { name: 'Show names' }).tap();
		await expect.poll(async () => (await names.boundingBox())!.width).toBe(open);
	});

	test('a group closes and opens without leftovers', async ({ page }) => {
		await load(page);
		const toggle = page.getByRole('rowheader', { name: 'Plans' }).locator('[data-gantt-toggle]');
		await toggle.tap();
		await expect(page.getByRole('rowheader', { name: 'Floor plan' })).toHaveCount(0);
		await expect(page.locator('[data-gantt-leaving]')).toHaveCount(0);
		await toggle.tap();
		await expect(page.getByRole('rowheader', { name: 'Floor plan' })).toBeVisible();
	});
});

test('a long title stays beside the names, and a narrow one leaves with its bar', async ({
	page
}) => {
	await load(page);
	const chart = page.locator('[data-gantt-chart]');
	const names = (await page.locator('[data-gantt-label-header]').boundingBox())!;
	const titles = page.locator('[data-gantt-bar] [data-gantt-bar-title]');
	await chart.evaluate((node) => (node.scrollLeft += 200));
	// No title that shows starts under the names.
	await expect
		.poll(() =>
			titles.evaluateAll(
				(all, edge) =>
					all.filter((title) => {
						const box = title.getBoundingClientRect();
						const bar = title.parentElement!.getBoundingClientRect();
						return (
							getComputedStyle(title).visibility === 'visible' &&
							box.width > 0 &&
							box.left < edge - 1 &&
							box.right > edge + 1 &&
							bar.right > box.right - 1
						);
					}).length,
				names.x + names.width
			)
		)
		.toBe(0);
});

for (const width of [390, 1280])
	test(`today’s pill stays whole in the timeline, or goes, at ${width}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/docs/components/gantt');
		const chart = page.locator('.doc-block').first().locator('[data-gantt-chart]');
		// The chart is a new one once the plan has moved to today.
		await page.locator('.doc-block').first().locator('.arrived').waitFor();
		await chart.scrollIntoViewIfNeeded();
		await chart.locator('[data-gantt-now]').waitFor({ state: 'attached' });
		// Where the chart is scrolled to when the line meets the names: read while it is drawn, which
		// it is not once scrolled under them.
		const met = await chart.evaluate((node) => {
			const line = node.querySelector('[data-gantt-now]')!;
			const names = node.querySelector('[data-gantt-label-header]')!;
			return (
				node.scrollLeft + line.getBoundingClientRect().left - names.getBoundingClientRect().right
			);
		});
		// How far the line is put past the names, and what the pill does then.
		for (const gap of [100, 4, -12, -90, 100]) {
			await chart.evaluate((node, left) => (node.scrollLeft = left), met - gap);
			await expect
				.poll(() =>
					chart.evaluate((node) => {
						const pill = node.querySelector<HTMLElement>('[data-gantt-now-label]')!;
						if (getComputedStyle(pill).visibility === 'hidden') return 'gone';
						const names = node.querySelector('[data-gantt-label-header]')!;
						const box = pill.getBoundingClientRect();
						const whole =
							box.left >= names.getBoundingClientRect().right - 1 &&
							box.right <= node.getBoundingClientRect().right + 1;
						return whole ? 'whole' : 'cut';
					})
				)
				.toBe(gap < 0 ? 'gone' : 'whole');
		}
	});

test('the title of a narrow bar stands after it, not over it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/lab/new/gantt');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('button', { name: 'View options' }).click();
	await page.getByRole('menuitem', { name: 'Zoom out' }).click();
	const gaps = () =>
		page.locator('[data-gantt-bar]:not([data-summary])').evaluateAll((bars) =>
			bars.flatMap((bar) => {
				const title = bar.querySelector('[data-gantt-bar-title]');
				const box = bar.getBoundingClientRect();
				if (!title || box.width > 72) return [];
				return Math.round(title.getBoundingClientRect().left - box.right);
			})
		);
	await expect.poll(async () => Math.min(...(await gaps()))).toBeGreaterThanOrEqual(0);
	expect((await gaps()).length).toBeGreaterThan(0);
});

test('a title beside its bar stays beside it after a change of scale', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/docs/components/gantt');
	const demo = page.locator('.doc-block').first();
	const chart = demo.locator('[data-gantt-chart]');
	await demo.locator('.arrived').waitFor();
	await chart.scrollIntoViewIfNeeded();
	await chart.locator('[data-gantt-now]').waitFor({ state: 'attached' });
	// Under the names while wide, so its title is moved along it; then narrow.
	await chart.evaluate((node) => (node.scrollLeft += 300));
	await expect(async () => {
		await demo.locator('[aria-label="month"]').click({ timeout: 1000 });
		await expect(demo.locator('[data-gantt-root]')).toHaveAttribute('data-scale', 'month', {
			timeout: 1000
		});
	}).toPass();
	await expect
		.poll(() =>
			chart.locator('[data-gantt-bar]').evaluateAll((bars) =>
				Math.max(
					...bars.flatMap((bar) => {
						const title = bar.querySelector('[data-gantt-bar-title]');
						if (!title || getComputedStyle(title).position !== 'absolute') return [];
						return title.getBoundingClientRect().left - bar.getBoundingClientRect().right;
					})
				)
			)
		)
		.toBeLessThanOrEqual(13);
	// Today’s line runs under the cells, thus under what they hold.
	const layer = (part: string) =>
		chart
			.locator(part)
			.first()
			.evaluate((node) => Number(getComputedStyle(node).zIndex));
	expect(await layer('[data-gantt-now]')).toBeLessThan(
		await layer('[data-gantt-row] > [role="gridcell"]')
	);
});

test('the plan of the server’s day is never seen to jump to today', async ({ browser }) => {
	for (const script of [false, true]) {
		const context = await browser.newContext({ javaScriptEnabled: script });
		const page = await context.newPage();
		// With script on but not here yet, as on a slow line.
		await page.route('**/*', (route) =>
			route.request().resourceType() === 'script' ? route.abort() : route.continue()
		);
		await page.goto('/docs/components/gantt', { waitUntil: 'domcontentloaded' });
		const root = page.locator('.doc-block').first().locator('[data-gantt-root]');
		await root.scrollIntoViewIfNeeded();
		const held = root.locator('> *').first();
		// Its room is kept either way; only without script is the day it was drawn for read.
		expect((await root.boundingBox())!.height).toBeGreaterThan(200);
		await expect(held).toHaveCSS('visibility', script ? 'hidden' : 'visible');
		await context.close();
	}
});
