import { expect, test, type Page } from '@playwright/test';

async function load(page: Page) {
	await page.goto('/lab/preview-card');
	await page.locator('main[data-hydrated]').waitFor();
}

const card = (page: Page) => page.locator('[data-preview-card-content]');

test('the server sends the links, and no card', async ({ request }) => {
	const html = await (await request.get('/lab/preview-card')).text();
	expect(html).toContain('href="#lucia"');
	expect(html).not.toContain('data-preview-card-content="true"');
});

test('it opens on hover and slides to the next link', async ({ page }) => {
	await load(page);
	await page.getByRole('link', { name: 'Lucía Fernández' }).hover();
	await expect(card(page)).toContainText('Gynaecologist');
	await expect(card(page)).not.toHaveAttribute('data-switching');
	await page.getByRole('link', { name: 'Martín Sosa' }).hover();
	await expect(card(page)).toContainText('Embryologist');
	await expect(card(page)).toHaveAttribute('data-switching', 'true');
	await expect(card(page)).toHaveCSS('transition-property', 'top, left');
});

test('the keyboard opens it and Escape closes it', async ({ page }) => {
	await load(page);
	// The first stop is the layout's skip link.
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await expect(card(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(card(page)).toHaveCount(0);
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	await page.getByRole('link', { name: 'Martín Sosa' }).hover();
	await expect(card(page)).toBeVisible();
	expect(errors).toEqual([]);
});
