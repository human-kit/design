import { devices, expect, test, type Locator } from '@playwright/test';

// The menu's action sheet is a drawer of two cards: with the glass flag on, the cards are the
// glass, never the box that holds them, and a submenu is a page on the same one.

const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];
test.use(phone);

const style = (part: Locator, property: string, pseudo?: string) =>
	part.evaluate((element, [name, of]) => getComputedStyle(element, of).getPropertyValue(name!), [
		property,
		pseudo
	] as const);

test('glass frosts the cards of the action sheet, not the drawer that holds them', async ({
	page
}) => {
	await page.goto('/lab/adaptive');
	await expect(page.locator('main[data-hydrated]')).toBeVisible();
	await page.evaluate(() => document.documentElement.setAttribute('data-material', 'glass'));
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();

	const menu = page.getByRole('menu').first();
	const drawer = page.getByRole('dialog');
	const card = menu.locator(':scope > [data-menu-card]');
	const surface = card.locator('[data-menu-surface]');
	const cancel = menu.locator(':scope > [data-menu-cancel-card]');
	await expect(cancel).toBeVisible();

	expect(await style(drawer, 'backdrop-filter')).toBe('none');
	expect(await style(drawer, 'background-color')).toBe('rgba(0, 0, 0, 0)');
	await expect.poll(() => style(surface, 'backdrop-filter')).toContain('blur(36px)');
	await expect.poll(() => style(cancel, 'backdrop-filter')).toContain('blur(36px)');

	await page.getByRole('menuitem', { name: 'Send to' }).tap();
	const submenu = page.getByRole('menu').nth(1);
	await expect(submenu).toBeVisible();
	// No surface and no fill of its own: the one glass of the sheet shows through the page.
	await expect(submenu.locator('[data-menu-surface]')).toHaveCount(0);
	const pageOfIt = submenu.locator('[data-menu-card]');
	expect(await style(pageOfIt, 'background-color')).toBe('rgba(0, 0, 0, 0)');
	expect(await style(pageOfIt, 'backdrop-filter')).toBe('none');
	// Once it has arrived, the page is as big as the card.
	await expect
		.poll(async () => {
			const [own, sheet] = [(await pageOfIt.boundingBox())!, (await card.boundingBox())!];
			return [own.x - sheet.x, own.y - sheet.y, own.height - sheet.height].map(Math.round);
		})
		.toEqual([0, 0, 0]);
});
