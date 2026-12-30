import { expect, test, type Page } from '@playwright/test';

// The kit's controls inside the headless toolbar.

async function load(page: Page) {
	await page.goto('/lab/toolbar');
	await page.locator('main[data-hydrated]').waitFor();
}

const button = (page: Page, name: string) => page.getByRole('button', { name });

test('one stop for Tab, and the arrows move through buttons and toggles', async ({ page }) => {
	await load(page);
	await button(page, 'Print').focus();
	await page.keyboard.press('ArrowRight');
	await expect(button(page, 'Bold')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect(button(page, 'Italic')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(button(page, 'After')).toBeFocused();
});

test('a control of a disabled group looks off and does nothing', async ({ page }) => {
	await load(page);
	const off = button(page, 'Delete');
	await expect(off).toHaveAttribute('aria-disabled', 'true');
	await expect(off).toHaveAttribute('data-disabled', 'true');
	await expect(off).toHaveCSS('opacity', '0.45');
	await off.click({ force: true });
	await expect(page.locator('output')).toHaveText('0');
});

for (const scope of ['toolbar', 'group']) {
	test(`the fields of a disabled ${scope} look off and keep their value`, async ({ page }) => {
		await load(page);
		const row = page.getByTestId(scope);
		const copies = row.getByRole('spinbutton', { name: 'Copies' });
		for (const box of [
			row.locator('[data-search-field-root]'),
			row.locator('[data-number-field-group]')
		]) {
			await expect(box).toHaveCSS('opacity', '0.45');
		}
		await row.getByRole('button', { name: 'Increment' }).click({ force: true });
		await row.getByRole('button', { name: 'Clear search' }).click({ force: true });
		await copies.click({ force: true });
		await page.keyboard.press('ArrowUp');
		await page.mouse.wheel(0, -100);
		await expect(copies).toHaveValue('2');
		await expect(row.getByRole('searchbox', { name: 'Search' })).toHaveValue('FIV');
	});
}

test.describe('with a finger', () => {
	test.use({ hasTouch: true });

	test('a tap on a disabled stepper does nothing', async ({ page }) => {
		await load(page);
		const row = page.getByTestId('toolbar');
		await row.getByRole('button', { name: 'Increment' }).tap({ force: true });
		await expect(row.getByRole('spinbutton', { name: 'Copies' })).toHaveValue('2');
	});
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

test.describe('on a narrow screen', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test('what does not fit goes to a menu, and the selection tools make room', async ({ page }) => {
		await page.goto('/lab/new/toolbar');
		await page.locator('main[data-hydrated]').waitFor();
		const bar = page.getByRole('toolbar');
		const fits = () => bar.evaluate((node) => node.scrollWidth - node.clientWidth);
		await expect.poll(fits).toBeLessThanOrEqual(0);
		await bar.getByRole('button', { name: 'More actions' }).tap();
		await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
		await page.keyboard.press('Escape');
		await page.getByText('Nine oocytes').selectText();
		await expect(bar.getByRole('button', { name: 'Highlight' })).toBeVisible();
		await expect.poll(fits).toBeLessThanOrEqual(0);
	});
});

test.describe('a floating bar with more than it has room for', () => {
	for (const width of [320, 360, 390, 430, 600, 800])
		test(`fits exactly at ${width}, with words selected too`, async ({ browser }) => {
			const touch = width < 700;
			const context = await browser.newContext({
				viewport: { width, height: 844 },
				hasTouch: touch,
				isMobile: touch
			});
			const page = await context.newPage();
			await page.goto('/docs/components/toolbar');
			const demo = page.locator('.doc-block').first();
			const bar = demo.getByRole('toolbar').first();
			await bar.scrollIntoViewIfNeeded();
			const over = () => bar.evaluate((node) => node.scrollWidth - node.clientWidth);
			await expect.poll(over).toBe(0);
			// Selected again until the page is there to hear it.
			await expect(async () => {
				await page.evaluate(() => getSelection()?.removeAllRanges());
				await demo.getByText('Nine oocytes').selectText();
				await expect(bar.getByRole('button', { name: 'Highlight' })).toBeVisible({ timeout: 1000 });
			}).toPass();
			await expect.poll(over).toBe(0);
			await context.close();
		});
});
