import { expect, test, type Locator } from '@playwright/test';

// A list reads without the pointer: its rows rest in the ink they have under it, and the pointer
// only adds the fill.

const paint = (row: Locator) =>
	row.evaluate((node) => {
		const style = getComputedStyle(node);
		return { ink: style.color, fill: style.backgroundColor };
	});

async function restsAsHovered(rows: Locator) {
	const first = rows.nth(0);
	const second = rows.nth(1);
	await expect(second).toBeVisible();
	await first.hover();
	await expect.poll(async () => (await paint(first)).fill).not.toBe('rgba(0, 0, 0, 0)');
	await expect.poll(async () => (await paint(second)).ink).toBe((await paint(first)).ink);
}

test('the rows of an option list rest in full ink', async ({ page }) => {
	await page.goto('/lab/lists');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('combobox', { name: 'Static doctor' }).click();
	await page.keyboard.press('ArrowDown');
	await restsAsHovered(page.getByRole('option'));
});

test('the rows of a nav list rest in full ink', async ({ page }) => {
	await page.goto('/docs/components/nav-list', { waitUntil: 'networkidle' });
	const list = page.locator('.doc-block').getByRole('list').first();
	// The current link is left out: it is lit at rest.
	await restsAsHovered(list.locator('a:not([aria-current])'));
});
