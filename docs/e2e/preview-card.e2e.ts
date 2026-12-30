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

test('it opens on hover and travels to the next link', async ({ page }) => {
	await load(page);
	await page.getByRole('link', { name: 'Lucía Fernández' }).hover();
	await expect(card(page)).toContainText('Gynaecologist');
	await expect(card(page)).not.toHaveAttribute('data-switching');
	await page.getByRole('link', { name: 'Martín Sosa' }).hover();
	await expect(card(page)).toContainText('embryologist');
	await expect(card(page)).toHaveAttribute('data-switching', 'true');
	const link = (await page.getByRole('link', { name: 'Martín Sosa' }).boundingBox())!;
	await expect.poll(async () => (await card(page).boundingBox())!.x).toBeCloseTo(link.x, 0);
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

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test('a hold peeks and stays, a press outside lets go', async ({ page }) => {
		await page.goto('/lab/new/preview-card');
		await page.locator('main[data-hydrated]').waitFor();
		const link = page.getByRole('link', { name: 'Lucía Fernández' });
		const box = (await link.boundingBox())!;
		const finger = await page.context().newCDPSession(page);
		await finger.send('Input.dispatchTouchEvent', {
			type: 'touchStart',
			touchPoints: [{ x: box.x + 20, y: box.y + box.height / 2 }]
		});
		await expect(card(page)).toBeVisible();
		await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await expect(card(page)).toBeVisible();
		expect(new URL(page.url()).hash).toBe('');
		await page.touchscreen.tap(30, 700);
		await expect(card(page)).toHaveCount(0);
	});
});
