import { expect, test, type Locator, type Page } from '@playwright/test';

// A 320px phone and a large text size: nothing may be left outside the screen or its box.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

/** Loads the fixture at a width and a text size, the browser's own setting. */
async function load(page: Page, width = 390, text = 16) {
	await page.setViewportSize({ width, height: 844 });
	const session = await page.context().newCDPSession(page);
	await session.send('Page.enable');
	await session.send('Page.setFontSizes', { fontSizes: { standard: text, fixed: 13 } });
	await page.goto('/lab/small-screens');
	await page.locator('main[data-hydrated]').waitFor();
}

const box = (locator: Locator) =>
	locator.evaluate((node) => {
		const { left, right, top, bottom, width, height } = node.getBoundingClientRect();
		return { left, right, top, bottom, width, height };
	});

async function expectInside(part: Locator, frame: Locator) {
	const [inner, outer] = [await box(part), await box(frame)];
	expect(inner.left).toBeGreaterThanOrEqual(outer.left - 0.5);
	expect(inner.right).toBeLessThanOrEqual(outer.right + 0.5);
}

for (const width of [320, 390]) {
	test(`the hex field stays in the colour picker's card at ${width}px`, async ({ page }) => {
		await load(page, width);
		const picker = page.getByTestId('color');
		const card = picker.locator('> *');
		await expectInside(picker.locator('label:has(input:not([type=range]))'), card);
	});
}

test('a date range in a dialog at 320px keeps its button on screen', async ({ page }) => {
	await load(page, 320);
	await page.getByRole('button', { name: 'Nueva paciente' }).tap();
	const dialog = page.getByRole('dialog', { name: 'Nueva paciente' });
	const range = dialog.getByRole('group', { name: 'Internación' });
	const button = range.getByRole('button');
	await expectInside(button, range);
	await expectInside(range, dialog);
	await button.tap();
	await expect(page.getByRole('grid').first()).toBeVisible();
});

test('a date range keeps one line at 360px', async ({ page }) => {
	await load(page, 360);
	const range = page.getByRole('group', { name: 'Fechas' });
	expect((await box(range)).height).toBe(40);
});

test('under 200% text nothing widens the page', async ({ page }) => {
	await load(page, 390, 32);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("under 200% text a footer's labels stay in their buttons", async ({ page }) => {
	await load(page, 390, 32);
	await page.getByRole('button', { name: 'Nueva paciente' }).tap();
	const dialog = page.getByRole('dialog', { name: 'Nueva paciente' });
	for (const name of ['Cancelar', 'Guardar']) {
		const button = dialog.getByRole('button', { name, exact: true });
		expect(await button.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
	}
});

test('under 200% text the calendar keeps its seven days', async ({ page }) => {
	await load(page, 390, 32);
	await page.getByTestId('date').getByRole('button').tap();
	const grid = page.getByRole('grid');
	const panel = page.getByRole('dialog').filter({ has: grid });
	const days = grid.getByRole('row').nth(2).getByRole('gridcell');
	await expect(days).toHaveCount(7);
	await expectInside(days.last(), panel);
	// Where the month is taller than the room, the popover scrolls to its last week.
	const lastWeek = grid.getByRole('row').last().getByRole('gridcell').first();
	await lastWeek.scrollIntoViewIfNeeded();
	expect(await panel.evaluate((node) => getComputedStyle(node).overflowY)).toBe('auto');
	await expectInside(lastWeek, panel);
});
