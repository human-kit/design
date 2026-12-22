import { expect, test, type Page } from '@playwright/test';

async function load(page: Page) {
	await page.goto('/lab/menubar');
	await page.locator('main[data-hydrated]').waitFor();
}

const name = (page: Page, text: string) => page.getByRole('menuitem', { name: text, exact: true });

test('the server gives the bar its one tab stop', async ({ request }) => {
	const html = await (await request.get('/lab/menubar')).text();
	expect(html).toMatch(/role="menubar"/);
	expect(html.match(/role="menuitem" tabindex="0"|tabindex="0"[^>]*role="menuitem"/g)).toHaveLength(
		1
	);
});

test('the first menu arrives with its motion, the next one swaps without it', async ({ page }) => {
	await load(page);
	await name(page, 'Record').click();
	const panel = page.getByRole('menu').last();
	await expect(panel).not.toHaveAttribute('data-switching');
	await name(page, 'View').hover();
	await expect(page.getByRole('menu')).toHaveCount(1);
	await expect(page.getByRole('menu')).toHaveAttribute('data-switching', 'true');
	await expect(page.getByRole('menu')).toHaveCSS('animation-name', 'none');
});

test('the open menu stands off the edge of the bar, its name on', async ({ page }) => {
	await load(page);
	await name(page, 'Record').click();
	const bar = (await page.getByRole('menubar').boundingBox())!;
	const panel = page.getByRole('menu');
	await expect
		.poll(async () => (await panel.boundingBox())!.y - (bar.y + bar.height))
		.toBeCloseTo(4, 0);
	const ink = await name(page, 'Record').evaluate((node) => getComputedStyle(node).color);
	expect(ink).not.toBe(await name(page, 'View').evaluate((node) => getComputedStyle(node).color));
});

test('the arrows go on from the rows of one menu to the next', async ({ page }) => {
	await load(page);
	await name(page, 'Record').focus();
	await page.keyboard.press('Enter');
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('menuitemcheckbox', { name: 'Photos' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(name(page, 'View')).toBeFocused();
});

test('a submenu opens at the side', async ({ page }) => {
	await load(page);
	await name(page, 'Record').click();
	await page.getByRole('menuitem', { name: 'Share' }).hover();
	await expect(page.getByRole('menuitem', { name: 'By email' })).toBeVisible();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	await name(page, 'Record').click();
	await name(page, 'Sort').hover();
	expect(errors).toEqual([]);
});
