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

test('the open menu stands off the edge of the bar, a fill under its name', async ({ page }) => {
	await load(page);
	await name(page, 'Record').click();
	const bar = (await page.getByRole('menubar').boundingBox())!;
	const panel = page.getByRole('menu');
	await expect
		.poll(async () => (await panel.boundingBox())!.y - (bar.y + bar.height))
		.toBeCloseTo(4, 0);
	const pill = page.locator('[data-menubar-pill]');
	for (const open of ['Record', 'View']) {
		await name(page, open).hover();
		await expect
			.poll(async () => (await pill.boundingBox())!.x)
			.toBeCloseTo((await name(page, open).boundingBox())!.x, 0);
		await expect(pill).toHaveCSS('opacity', '1');
	}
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

test('a press dragged onto a row and released chooses it', async ({ page }) => {
	await page.goto('/lab/new/menubar');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('menuitem', { name: 'Record' }).hover();
	await page.mouse.down();
	const row = (await page.getByRole('menuitem', { name: 'Print' }).boundingBox())!;
	await page.mouse.move(row.x + 30, row.y + row.height / 2, { steps: 6 });
	await page.mouse.up();
	await expect(page.locator('span[aria-live]')).toHaveText('Sent to the printer');
	await expect(page.getByRole('menu')).toHaveCount(0);
});

test.describe('on a phone', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test('a menu is a sheet, with its submenu pushed in it', async ({ page }) => {
		await page.goto('/lab/new/menubar');
		await page.locator('main[data-hydrated]').waitFor();
		await page.getByRole('menuitem', { name: 'Record' }).tap();
		await page.getByRole('menuitem', { name: 'Share' }).tap();
		await expect(page.getByRole('menuitem', { name: 'Copy the link' })).toBeVisible();
		await page.getByRole('menuitem', { name: 'Back' }).tap();
		await page.getByRole('menuitem', { name: 'Cancel' }).tap();
		await expect(page.getByRole('menu')).toHaveCount(0);
	});
});

test('the fill of a pressed name does not blink as its menu opens', async ({ page }) => {
	await load(page);
	const name = page.locator('[data-menubar-trigger]').first();
	await name.click();
	await expect(name).toHaveAttribute('aria-expanded', 'true');
	const pill = page.locator('[data-menubar-pill]').first();
	// There at once: a fade in would leave the name bare for a moment.
	await expect(pill).toHaveCSS('transition-duration', '0s');
	await expect(pill).toHaveCSS('opacity', '1');
});
