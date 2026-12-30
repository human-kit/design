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

test('only a slide really cut at a side is blurred, inside its own shape', async ({ page }) => {
	// Narrow, the demo shows a slide and a part of the next: three to a view cut nothing.
	await page.setViewportSize({ width: 420, height: 800 });
	await page.goto('/docs/components/carousel');
	const root = page.locator('[aria-label="Clinics"]').first();
	const viewport = root.locator('[data-carousel-viewport]');
	const edge = (side: string) => root.locator(`[data-scroll-edge="${side}"]`);
	// The docs page says false until it is hydrated, which takes long on a cold dev server.
	await expect(edge('right')).toHaveAttribute('data-more', 'true', { timeout: 60_000 });
	await expect(edge('left')).toHaveAttribute('data-more', 'false');
	// At rest on the second slide the first is out of view: nothing is cut at the start.
	await root.locator('[data-carousel-slide-trigger="1"]').click();
	await expect
		.poll(() => viewport.evaluate((node) => Math.round(node.scrollLeft)))
		.toBeGreaterThan(100);
	await page.waitForTimeout(600);
	await expect(edge('left')).toHaveAttribute('data-more', 'false');
	// Held part way by the mouse, the first is cut: its effect ends where the slide does.
	const box = (await viewport.boundingBox())!;
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 60, y, { steps: 6 });
	await expect(edge('left')).toHaveAttribute('data-more', 'true');
	await expect(edge('left').locator('[data-pane="4"]')).toHaveCSS('clip-path', /^inset\(.*round/);
});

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

test('past an end a mouse stretches the slides like rubber, and they spring back', async ({
	page
}) => {
	await page.goto('/lab/carousel');
	await page.locator('main[data-hydrated]').waitFor();
	const carousel = page.getByTestId('one');
	const view = carousel.locator('[data-carousel-viewport]');
	const slide = view.locator('[data-carousel-item] > *').first();
	await view.scrollIntoViewIfNeeded();
	const rest = (await slide.boundingBox())!.x;
	const box = (await view.boundingBox())!;
	const y = box.y + box.height / 2;
	await page.mouse.move(box.x + 40, y);
	await page.mouse.down();
	await page.mouse.move(box.x + 240, y, { steps: 8 });
	const pulled = (await slide.boundingBox())!.x - rest;
	// It follows, but less than the pointer, and the window keeps round corners.
	expect(pulled).toBeGreaterThan(30);
	expect(pulled).toBeLessThan(150);
	await expect(view).toHaveAttribute('style', /clip-path: inset\(.*round/);
	expect(await view.evaluate((node) => node.scrollLeft)).toBeLessThan(1);
	await page.mouse.up();
	await expect.poll(async () => (await slide.boundingBox())!.x).toBeCloseTo(rest, 0);
	await expect(view).not.toHaveAttribute('style', /clip-path/);
});

test('the ring of the thumbnails is as far along as the slides are', async ({ page }) => {
	await page.goto('/lab/carousel');
	await page.locator('main[data-hydrated]').waitFor();
	const carousel = page.getByTestId('thumbs');
	const strip = carousel.locator('[data-ring-ready]');
	const view = carousel.locator('[data-carousel-viewport]');
	await view.scrollIntoViewIfNeeded();
	const thumbs = carousel.locator('[data-carousel-slide-trigger]');
	const step = (await thumbs.nth(1).boundingBox())!.x - (await thumbs.first().boundingBox())!.x;
	const items = view.locator('[data-carousel-item]');
	const stride = (await items.nth(1).boundingBox())!.x - (await items.first().boundingBox())!.x;
	// The ring's place: the computed translate is a length, or a calc that a box of its own resolves.
	const ring = () =>
		strip.evaluate((node) => {
			const probe = document.createElement('i');
			probe.style.cssText = `position:absolute;translate:${getComputedStyle(node, '::after').translate}`;
			node.append(probe);
			const x = parseFloat(getComputedStyle(probe).translate) || 0;
			probe.remove();
			return x;
		});
	// Held part of the way to the second slide by a mouse.
	const box = (await view.boundingBox())!;
	const y = box.y + box.height / 2;
	await page.mouse.move(box.x + box.width - 40, y);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width - 40 - stride * 0.4, y, { steps: 10 });
	await expect.poll(() => view.evaluate((node) => node.scrollLeft)).toBeGreaterThan(stride / 4);
	await expect
		.poll(async () => {
			const scrolled = await view.evaluate((node) => node.scrollLeft);
			return Math.abs((await ring()) - (scrolled / stride) * step);
		})
		.toBeLessThan(2);
	expect(await ring()).toBeGreaterThan(step / 5);
	await page.mouse.up();
});
