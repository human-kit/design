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

test('a number field in a disabled toolbar looks off and its steppers do nothing', async ({
	page
}) => {
	await load(page);
	const input = page.getByRole('spinbutton', { name: 'Copies' });
	const box = page.getByRole('group').filter({ has: input }).last();
	await expect(box).toHaveCSS('opacity', '0.45');
	const { x, y, width, height } = (await box.boundingBox())!;
	// Past the minus and the plus, at the start of the box.
	await page.mouse.click(x + height * 1.5, y + height / 2);
	await page.mouse.click(x + height / 2, y + height / 2);
	await expect(input).toHaveValue('2');
	expect(width).toBeGreaterThan(height * 2);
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
