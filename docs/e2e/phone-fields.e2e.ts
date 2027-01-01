import { expect, test, type Locator, type Page } from '@playwright/test';

// What only a finger finds: a caret drawn under a chip, a month that will not turn, two small
// targets side by side.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function open(page: Page, part: string) {
	await page.goto(`/docs/components/${part}`);
	await page.waitForLoadState('networkidle');
}

for (const part of ['tags-input', 'combobox']) {
	test(`the caret of an empty ${part} with chips is over no chip`, async ({ page }) => {
		await open(page, part);
		const input = page
			.locator('[data-chip]')
			.first()
			.locator('xpath=ancestor::*[.//input[@data-chip-input]][1]//input[@data-chip-input]');
		await input.evaluate((node) => node.scrollIntoView({ block: 'center' }));
		await input.tap();
		const onTop = await input.evaluate((node) => {
			const box = node.getBoundingClientRect();
			return document.elementFromPoint(box.x + 1, box.y + box.height / 2) === node;
		});
		expect(onTop).toBe(true);
	});
}

// A finger drawn across the days, as the browser gets it.
async function swipe(page: Page, grid: Locator, toward: -1 | 1) {
	const box = (await grid.boundingBox())!;
	const session = await page.context().newCDPSession(page);
	const y = box.y + box.height * 0.6;
	let x = box.x + box.width / 2 - toward * 60;
	await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
	for (let step = 0; step < 8; step++) {
		x += toward * 15;
		await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
	}
	await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await session.detach();
}

test('long weekdays widen no column, and a swipe turns the month', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 760 });
	await open(page, 'calendar');
	const grid = page.locator('[data-calendar-grid]').first();
	const width = (await grid.boundingBox())!.width;

	const style = page.getByRole('combobox', { name: 'Weekday style' }).first();
	await style.click();
	await page.getByRole('option', { name: 'Long', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);

	await expect(grid.locator('th').first()).toHaveAttribute('aria-label', /day$/);
	await expect(grid.locator('th').first()).toHaveText(/^\s*\w{3}\s*$/);
	expect((await grid.boundingBox())!.width).toBe(width);

	const month = grid.locator('[data-calendar-month]').first();
	const first = (await month.getAttribute('aria-label'))!;
	await grid.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	await swipe(page, grid, -1);
	await expect(month).not.toHaveAttribute('aria-label', first);
	await swipe(page, grid, 1);
	await expect(month).toHaveAttribute('aria-label', first);
});

test('a swipe turns the month in the date picker', async ({ page }) => {
	await open(page, 'date-picker');
	await page
		.getByRole('button', { name: /calendar|date/i })
		.filter({ visible: true })
		.first()
		.tap();
	const grid = page.locator('[data-calendar-grid]').filter({ visible: true }).first();
	const month = grid.locator('[data-calendar-month]').first();
	const first = (await month.getAttribute('aria-label'))!;
	await swipe(page, grid, -1);
	await expect(month).not.toHaveAttribute('aria-label', first);
});

test('the clear and the toggle of a combobox stand close, each with a finger of room', async ({
	page
}) => {
	await open(page, 'combobox');
	const clear = page
		.locator('button:has(svg.lucide-x) + button:has(svg.lucide-chevron-down)')
		.locator('xpath=preceding-sibling::button[1]')
		.filter({ visible: true })
		.first();
	await clear.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	const got = await clear.evaluate((node) => {
		const toggle = node.nextElementSibling!;
		const reach = (button: Element) => {
			const glyph = button.querySelector('svg')!.getBoundingClientRect();
			const y = glyph.y + glyph.height / 2;
			const hit = (x: number) => button.contains(document.elementFromPoint(x, y));
			let left = 0;
			let right = 0;
			while (left < 60 && hit(glyph.x + glyph.width / 2 - left - 0.5)) left++;
			while (right < 60 && hit(glyph.x + glyph.width / 2 + right + 0.5)) right++;
			return left + right;
		};
		const a = node.querySelector('svg')!.getBoundingClientRect();
		const b = toggle.querySelector('svg')!.getBoundingClientRect();
		return { gap: b.x - a.right, clear: reach(node), toggle: reach(toggle) };
	});
	expect(got.gap).toBeLessThanOrEqual(8);
	expect(got.clear).toBeGreaterThanOrEqual(40);
	expect(got.toggle).toBeGreaterThanOrEqual(40);
});
