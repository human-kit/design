import { devices, expect, test, type Locator } from '@playwright/test';

// The menu's action sheet is a drawer of two cards: with the glass flag on, the cards are the
// glass, never the box that holds them, and a submenu still covers the whole sheet.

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
	const surface = card.locator(':scope > [data-menu-surface]');
	const cancel = menu.locator(':scope > [data-menu-cancel-card]');
	await expect(cancel).toBeVisible();

	expect(await style(drawer, 'backdrop-filter')).toBe('none');
	expect(await style(drawer, 'background-color')).toBe('rgba(0, 0, 0, 0)');
	// The glass comes back once the sheet is still.
	await expect.poll(() => style(surface, 'backdrop-filter')).toContain('blur(48px)');
	await expect.poll(() => style(cancel, 'backdrop-filter')).toContain('blur(48px)');

	const whole = async () => (await menu.boundingBox())!;
	await page.getByRole('menuitem', { name: 'Send to' }).tap();
	const submenu = page.getByRole('menu').nth(1);
	const solid = submenu.locator('[data-menu-card]');
	await expect(solid).toBeVisible();
	expect(await style(solid.locator(':scope > [data-menu-surface]'), 'backdrop-filter')).toBe(
		'none'
	);
	// Once both have settled, the submenu's card is the size of the sheet.
	await expect
		.poll(async () => {
			const [own, sheet] = [(await solid.boundingBox())!, await whole()];
			return [own.x - sheet.x, own.y - sheet.y, own.height - sheet.height].map(Math.round);
		})
		.toEqual([0, 0, 0]);
});
