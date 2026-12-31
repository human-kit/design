import { expect, test, type Locator, type Page } from '@playwright/test';

// Toasts on a phone stand at the top: under the screen's edge, stacked downward, swiped away
// upward. Elsewhere they stand at the bottom.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const front = async (toasts: Locator) => (await toasts.first().boundingBox())!.y;

async function show(page: Page, path = '/lab/glass') {
	await page.goto(path);
	await page.locator('main[data-ready]').waitFor();
	await page.locator('[data-open="toasts"]').click();
	const toasts = page.locator('[data-toast-root]');
	await expect(toasts).toHaveCount(3);
	await expect(toasts.first()).not.toHaveAttribute('data-entering');
	return toasts;
}

test('on a phone the stack stands at the top and grows downward', async ({ page }) => {
	const toasts = await show(page);
	await expect.poll(async () => Math.round(await front(toasts))).toBe(16);
	const [first, behind] = await toasts.evaluateAll((nodes) =>
		nodes.slice(0, 2).map((node) => node.getBoundingClientRect().bottom)
	);
	expect(behind).toBeGreaterThan(first);
});

test('it follows a change of screen while the page is open', async ({ page }) => {
	const toasts = await show(page);
	await expect.poll(() => front(toasts)).toBeLessThan(100);
	await page.setViewportSize({ width: 800, height: 900 });
	await expect.poll(() => front(toasts)).toBeGreaterThan(600);
});

test('position="bottom" keeps the stack at the bottom of a phone', async ({ page }) => {
	const toasts = await show(page, '/lab/glass?toasts=bottom');
	await expect.poll(() => front(toasts)).toBeGreaterThan(600);
});

test.describe('under a mouse', () => {
	test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false });

	test('the stack stands at the bottom', async ({ page }) => {
		const toasts = await show(page);
		await expect.poll(() => front(toasts)).toBeGreaterThan(600);
	});

	test('position="top" takes it to the top', async ({ page }) => {
		const toasts = await show(page, '/lab/glass?toasts=top');
		await expect.poll(async () => Math.round(await front(toasts))).toBe(16);
	});
});

test('a swipe up dismisses the front toast', async ({ page }) => {
	const toasts = await show(page);
	const box = (await toasts.first().boundingBox())!;
	const session = await page.context().newCDPSession(page);
	const x = box.x + 80;
	const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
		session.send('Input.dispatchTouchEvent', {
			type,
			touchPoints: y === undefined ? [] : [{ x, y }]
		});
	await touch('touchStart', box.y + box.height - 8);
	for (let step = 1; step <= 8; step++)
		await touch('touchMove', box.y + box.height - 8 - step * 12);
	await touch('touchEnd');
	await expect(toasts).toHaveCount(2);
});
