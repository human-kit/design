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
