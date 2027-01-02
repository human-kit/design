import { devices, expect, test, type Page } from '@playwright/test';

// The search of the docs: the kit's command palette, over the ranking of the search index.

async function open(page: Page) {
	test.setTimeout(90_000);
	await page.goto('/docs/components/button');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	await page.getByRole('button', { name: 'Search documentation' }).click();
	const panel = page.getByRole('dialog', { name: 'Search documentation' });
	await expect(panel.getByRole('combobox')).toBeFocused();
	return panel;
}

test('lists the hits in the order of the index, and Enter goes to the first', async ({ page }) => {
	const panel = await open(page);
	await expect(panel.getByText('Write to search the components and the guides.')).toBeVisible();
	await panel.getByRole('combobox').fill('date picker');
	// The index is built on the dev server's first ask for it.
	await expect(panel.getByRole('option').first()).toHaveText('Date Picker', { timeout: 30_000 });
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/docs\/components\/date-picker$/);
	await expect(panel).toBeHidden();
});

test('says so when nothing matches', async ({ page }) => {
	const panel = await open(page);
	await panel.getByRole('combobox').fill('zzzz');
	await expect(panel.getByText('No results for “zzzz”')).toBeVisible({ timeout: 30_000 });
});

test.describe('on a phone', () => {
	const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];
	test.use(phone);

	test('is a sheet', async ({ page }) => {
		const panel = await open(page);
		await expect(page.locator('[data-presentation="dialog"]')).toHaveCount(0);
		await panel.getByRole('combobox').fill('tabs');
		await panel.getByRole('option').first().tap();
		await expect(page).toHaveURL(/\/docs\/components\/tabs$/);
	});
});
