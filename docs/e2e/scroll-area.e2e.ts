import { expect, test, type Page } from '@playwright/test';

// The scroll area over the headless parts: the native scroller with the kit's bar over it.

async function load(page: Page) {
	await page.goto('/lab/scroll-area');
	await page.locator('main[data-hydrated]').waitFor();
}

const viewport = (page: Page, name: string) => page.getByRole('region', { name });
const bar = (page: Page, id: string, orientation = 'vertical') =>
	page.getByTestId(id).locator(`[data-scroll-area-scrollbar][data-orientation="${orientation}"]`);

test('a region that overflows takes the focus and shows a bar', async ({ page }) => {
	await load(page);
	await expect(viewport(page, 'Patients')).toHaveAttribute('tabindex', '0');
	await expect(bar(page, 'tall')).toHaveCSS('opacity', '1');
	await expect(bar(page, 'short')).toHaveCSS('visibility', 'hidden');
	await expect(viewport(page, 'Notes')).not.toHaveAttribute('tabindex');
	await viewport(page, 'Patients').focus();
	await page.keyboard.press('End');
	await expect(viewport(page, 'Patients')).not.toHaveAttribute('data-overflow-y-end');
	await expect(viewport(page, 'Patients')).toHaveAttribute('data-overflow-y-start');
});

test('a padding on the area pads the content, and the old attributes stay', async ({ page }) => {
	await load(page);
	const region = viewport(page, 'Patients');
	await expect(region).toHaveCSS('padding-top', '0px');
	await expect(region.locator('[data-scroll-area-content]')).toHaveCSS('padding-top', '12px');
	await expect(region).toHaveAttribute('data-more-end', 'true');
	await expect(region).not.toHaveAttribute('data-more-start');
	await region.focus();
	await page.keyboard.press('End');
	await expect(region).toHaveAttribute('data-more-start', 'true');
	await expect(region).not.toHaveAttribute('data-more-end');
});

test('a row lays out by its content class and scrolls sideways', async ({ page }) => {
	await load(page);
	const row = viewport(page, 'Days');
	expect(await row.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
	await expect(bar(page, 'wide', 'horizontal')).toHaveCSS('opacity', '1');
});

test('the bar does not move the content when the page hydrates', async ({ page, browser }) => {
	await load(page);
	const hydrated = await page.getByTestId('tall').locator('li').first().boundingBox();
	const still = await browser.newPage({ javaScriptEnabled: false });
	await still.goto(page.url());
	await expect(still.getByTestId('tall').locator('li').first()).toBeVisible();
	const served = await still.getByTestId('tall').locator('li').first().boundingBox();
	expect(served!.width).toBeLessThanOrEqual(hydrated!.width);
	// With no script the browser's own bar is there.
	await expect(still.getByRole('region', { name: 'Patients' })).not.toHaveCSS(
		'scrollbar-width',
		'none'
	);
	await still.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => {
		if (['error', 'warning'].includes(message.type())) errors.push(message.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	expect(errors).toEqual([]);
});
