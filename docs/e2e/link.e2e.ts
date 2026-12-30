import { expect, test, type Page } from '@playwright/test';

// The link over the headless part: what it adds to the anchor, and what it must not lose.

async function load(page: Page) {
	await page.goto('/lab/link');
	await page.locator('main[data-hydrated]').waitFor();
}

const link = (page: Page, name: string) => page.getByRole('link', { name });

test('an external link opens apart and says so', async ({ page }) => {
	await load(page);
	const outside = link(page, 'Outside (opens in a new tab)');
	await expect(outside).toHaveAttribute('target', '_blank');
	await expect(outside).toHaveAttribute('rel', 'noopener noreferrer');
	await expect(outside.locator('svg')).toHaveCount(1);
	await expect(link(page, 'Own rel (opens in a new tab)')).toHaveAttribute('rel', 'me');
});

test('current is marked, given as the prop or as the attribute', async ({ page }) => {
	await load(page);
	await expect(link(page, 'By attribute')).toHaveAttribute('aria-current', 'page');
	await expect(link(page, 'By prop')).toHaveAttribute('aria-current', 'step');
	await expect(link(page, 'Plain')).not.toHaveAttribute('aria-current');
});

test('a disabled link loses its address and its line', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Turn off' }).click();
	const off = link(page, 'Turns off');
	await expect(off).toHaveAttribute('aria-disabled', 'true');
	await expect(off).not.toHaveAttribute('href');
	await off.hover({ force: true });
	await expect(off).toHaveCSS('text-decoration-color', 'rgba(0, 0, 0, 0)');
});

test('the server sends a working anchor', async ({ request }) => {
	const html = await (await request.get('/lab/link')).text();
	expect(html).toMatch(/<a[^>]*href="\/lab\/link"[^>]*>(<!--[^>]*-->)*Plain/);
	expect(html).toMatch(/<a[^>]*aria-current="page"/);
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

test('it dims while pressed, and reaches past its words', async ({ page }) => {
	await load(page);
	const plain = link(page, 'Plain');
	const box = (await plain.boundingBox())!;
	const line = await plain.evaluate((node) => parseFloat(getComputedStyle(node).lineHeight));
	expect(box.height).toBeGreaterThan(line);
	await page.mouse.move(box.x + 5, box.y + 1);
	await page.mouse.down();
	await expect(plain).toHaveCSS('opacity', '0.45');
	await page.mouse.move(0, 0);
	await page.mouse.up();
	await expect(plain).toHaveCSS('opacity', '1');
});
