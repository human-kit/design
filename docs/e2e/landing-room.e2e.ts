import { expect, test, type Locator, type Page } from '@playwright/test';

// The landing on a phone, driven by a finger: the parts take their touch heights, and the room
// around them has to grow with them. The measure's rules stand each control's own height apart,
// so every part sits between its two rules and the three rows never meet; the marks say the
// heights the device draws. The plate's toolbar keeps a touch gap between the search and the
// select, and the count of its foot stays on one line, whatever page it is on.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

type Box = { x: number; y: number; width: number; height: number };

async function rect(locator: Locator): Promise<Box> {
	const box = await locator.boundingBox();
	if (!box) throw new Error('The element is not drawn');
	return box;
}

async function load(page: Page) {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
}

test('the page is as wide as the screen, its header included', async ({ page }) => {
	for (const width of [320, 360, 390, 412, 480, 639, 640, 768]) {
		await page.setViewportSize({ width, height: 844 });
		await load(page);
		const over = await page.evaluate(() => {
			const header = document.querySelector('header')!;
			return [
				document.documentElement.scrollWidth - document.documentElement.clientWidth,
				header.scrollWidth - header.clientWidth
			];
		});
		expect(over, `${width}px`).toEqual([0, 0]);
	}
});

/** The gap between controls, read off the page's own token in pixels: 12 on touch. */
const roomGap = (page: Page) =>
	page.evaluate(() => {
		const probe = document.body.appendChild(document.createElement('div'));
		probe.style.width = 'var(--room-gap)';
		const width = probe.getBoundingClientRect().width;
		probe.remove();
		return width;
	});

/** Each row of the measure, against the heights the density should draw. */
async function checkMeasure(page: Page, expected: Record<string, number>) {
	await load(page);
	const rows = page.locator('[data-measure]');
	await expect(rows).toHaveCount(3);
	await rows.first().scrollIntoViewIfNeeded();

	let previousBottom = -Infinity;
	for (const row of await rows.all()) {
		const size = (await row.getAttribute('data-measure')) ?? '';
		const rules = await rect(row.locator('[data-measure-rules]'));
		expect(Math.round(rules.height)).toBe(expected[size]);
		// The rules are drawn 1px outside the box: a row starts below the last one's rule.
		expect(rules.y - 1).toBeGreaterThan(previousBottom + 1);
		previousBottom = rules.y + rules.height + 1;

		for (const part of [row.getByRole('button', { name: 'Save' }), row.getByRole('textbox')]) {
			const box = await rect(part);
			expect(Math.round(box.height)).toBe(expected[size]);
			expect(box.y).toBeGreaterThanOrEqual(rules.y - 0.5);
			expect(box.y + box.height).toBeLessThanOrEqual(rules.y + rules.height + 0.5);
			expect(box.x + box.width).toBeLessThanOrEqual(rules.x + rules.width + 0.5);
		}

		// The mark says the height drawn: of its two numbers, the one shown.
		const mark = row.locator('[data-measure-mark]');
		expect(await mark.evaluate((node) => (node as HTMLElement).innerText.trim())).toBe(
			String(expected[size])
		);
	}
}

test('the rows of the measure do not overlap, and each part stands between its rules', async ({
	page
}) => {
	await checkMeasure(page, { sm: 32, default: 40, lg: 44 });
});

test.describe('under a mouse', () => {
	test.use({ viewport: { width: 1280, height: 900 }, hasTouch: false, isMobile: false });

	test('the measure keeps the compact heights and their marks', async ({ page }) => {
		await checkMeasure(page, { sm: 24, default: 26, lg: 30 });
	});
});

test('the search and the select of the plate keep the touch gap between them', async ({ page }) => {
	await load(page);
	const plate = page.locator('#plate');
	const search = plate.getByRole('searchbox', { name: 'Search patients' });
	await search.scrollIntoViewIfNeeded();
	const field = await search.evaluate((node) => {
		const { x, width } = node.parentElement!.getBoundingClientRect();
		return { x, width };
	});
	const select = await rect(plate.getByRole('combobox', { name: /Doctor/ }));
	const gap = await roomGap(page);
	expect(gap).toBe(12);
	expect(select.x - (field.x + field.width)).toBeGreaterThanOrEqual(gap - 0.5);
});

test('the count of the plate stays on one line, on every page', async ({ page }) => {
	await load(page);
	const plate = page.locator('#plate');
	const count = plate.locator('p.tabular-nums').first();
	await count.scrollIntoViewIfNeeded();

	// Hydrated once the action answers: two more patients make the longest count, 22–28 of 30.
	const add = plate.getByRole('button', { name: 'New patient' });
	await expect(async () => {
		await add.click();
		await expect(count).toHaveText(/of 29$/, { timeout: 500 });
	}).toPass();
	await add.click();
	await expect(count).toHaveText(/of 30$/);
	const next = plate.getByRole('button', { name: 'Next page' });
	while (await next.isEnabled()) await next.click();
	await expect(count).toHaveText('29–30 of 30');

	for (const text of ['29–30 of 30', '22–28 of 30']) {
		if (text === '22–28 of 30') await plate.getByRole('button', { name: 'Previous page' }).click();
		await expect(count).toHaveText(text);
		const lines = await count.evaluate((node) => {
			const height = node.getBoundingClientRect().height;
			return Math.round(height / parseFloat(getComputedStyle(node).lineHeight));
		});
		expect(lines).toBe(1);
		// The count and the pages share the foot without running into each other.
		const pages = await rect(plate.getByRole('navigation', { name: 'Pages of patients' }));
		const box = await rect(count);
		expect(box.x + box.width).toBeLessThanOrEqual(pages.x);
	}
});

test('the plate keeps the page gutter and its table shows whole columns', async ({ page }) => {
	await load(page);
	const plate = page.locator('#plate > div').first();
	const box = await rect(plate);
	const width = page.viewportSize()?.width ?? 390;
	expect(box.x).toBeGreaterThanOrEqual(12);
	expect(width - (box.x + box.width)).toBeGreaterThanOrEqual(12);

	// The patient and the state only: no column cut at the edge, no sideways scroll.
	const table = page.getByRole('grid', { name: 'Patients' });
	const frame = await table.evaluate((node) => {
		const parent = node.parentElement!;
		return { client: parent.clientWidth, scroll: parent.scrollWidth };
	});
	expect(frame.scroll).toBeLessThanOrEqual(frame.client);
	const heads = table.getByRole('columnheader');
	await expect(heads.filter({ visible: true })).toHaveText(['Patient', 'State']);
	for (const head of await heads.filter({ visible: true }).all()) {
		const { x, width: w } = await rect(head);
		expect(x).toBeGreaterThanOrEqual(box.x - 0.5);
		expect(x + w).toBeLessThanOrEqual(box.x + box.width + 0.5);
	}
});
