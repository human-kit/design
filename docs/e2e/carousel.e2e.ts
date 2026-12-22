import { expect, test, type Page } from '@playwright/test';

async function load(page: Page) {
	await page.goto('/lab/carousel');
	await page.locator('main[data-hydrated]').waitFor();
}

const next = (page: Page, id: string) =>
	page.getByTestId(id).getByRole('button', { name: /next/i });
const previous = (page: Page, id: string) =>
	page.getByTestId(id).getByRole('button', { name: /previous/i });
const current = (page: Page, id: string) =>
	page.getByTestId(id).locator('[data-carousel-slide-trigger][data-current]');

test('the arrows and the dots move the slides', async ({ page }) => {
	await load(page);
	await expect(previous(page, 'one')).toHaveAttribute('aria-disabled', 'true');
	await next(page, 'one').click();
	await expect(page.getByTestId('one')).toContainText('2 of 6');
	await page.getByTestId('one').locator('[data-carousel-slide-trigger="5"]').click();
	await expect(next(page, 'one')).toHaveAttribute('aria-disabled', 'true');
});

test('the keys move them from the viewport', async ({ page }) => {
	await load(page);
	await page.getByTestId('one').locator('[data-carousel-viewport]').focus();
	await page.keyboard.press('End');
	await expect(page.getByTestId('one')).toContainText('6 of 6');
});

test('with every slide in view there are no controls', async ({ page }) => {
	await load(page);
	const fits = page.getByTestId('fits');
	await expect(fits.getByRole('button')).toHaveCount(0);
	await expect(fits.locator('[data-carousel-slide-triggers]')).toBeHidden();
});

test('the room of the viewport holds a ring, and hides the next slide', async ({ page }) => {
	await load(page);
	const room = await page
		.getByTestId('one')
		.locator('[data-carousel-viewport]')
		.evaluate((viewport) => {
			const style = getComputedStyle(viewport);
			const [first, second] = viewport.querySelectorAll('[data-carousel-item]');
			return {
				padding: parseFloat(style.paddingLeft),
				hidden: second.getBoundingClientRect().left - viewport.getBoundingClientRect().right,
				gap: second.getBoundingClientRect().left - first.getBoundingClientRect().right
			};
		});
	expect(room.padding).toBeGreaterThanOrEqual(8);
	expect(room.gap).toBe(12);
	expect(room.hidden).toBeGreaterThanOrEqual(0);
});

test('the thumbnails start where the slide does, with room for the ring', async ({ page }) => {
	await load(page);
	const root = page.getByTestId('thumbs');
	const slide = await root.locator('[data-carousel-item]').first().boundingBox();
	const thumbnail = await root.locator('[data-carousel-slide-trigger]').first().boundingBox();
	expect(thumbnail?.x).toBeCloseTo(slide!.x, 1);
	const room = await root
		.locator('[data-carousel-slide-triggers]')
		.evaluate((strip) => parseFloat(getComputedStyle(strip).paddingLeft));
	expect(room).toBeGreaterThanOrEqual(4);
});

test('an arrow that reaches its end still takes the next quick tap', async ({ page }) => {
	await load(page);
	const arrow = next(page, 'one');
	for (let i = 0; i < 5; i++) await arrow.click();
	await expect(arrow).toHaveAttribute('aria-disabled', 'true');
	await expect(arrow).toHaveCSS('pointer-events', 'auto');
	await expect(arrow).toHaveCSS('pointer-events', 'none');
});

test('autoplay changes the slide, and its button stops it', async ({ page }) => {
	await load(page);
	await expect(current(page, 'auto')).toHaveAttribute('data-carousel-slide-trigger', '1', {
		timeout: 15000
	});
	await page.getByTestId('auto').locator('[data-carousel-autoplay]').click();
	await expect(page.getByTestId('auto').locator('[data-carousel-root]')).not.toHaveAttribute(
		'data-rotating'
	);
});

test('with less motion asked for, autoplay does not start', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page);
	await expect(page.getByTestId('auto').locator('[data-carousel-root]')).not.toHaveAttribute(
		'data-rotating'
	);
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

	test('the arrows are out of view but there for a keyboard', async ({ page }) => {
		await load(page);
		const arrow = next(page, 'one');
		await expect(arrow).toHaveCSS('width', '1px');
		await page.getByTestId('one').locator('[data-carousel-viewport]').focus();
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');
		await expect(arrow).toBeFocused();
		await expect(arrow).toHaveCSS('width', '40px');
	});
});

test('with no script the slides are there and scroll', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto('/lab/carousel');
	const viewport = page.getByTestId('one').locator('[data-carousel-viewport]');
	await expect(viewport.locator('[data-carousel-item]')).toHaveCount(6);
	expect(await viewport.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
	await context.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	await next(page, 'one').click();
	expect(errors).toEqual([]);
});
