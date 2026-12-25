import { expect, test, type Page } from '@playwright/test';

// Toasts at the top of a phone: under the screen's edge, stacked downward, swiped away upward.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function show(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main[data-ready]').waitFor();
	await page.locator('[data-open="toasts"]').tap();
	const toasts = page.locator('[data-toast-root]');
	await expect(toasts).toHaveCount(3);
	await expect(toasts.first()).not.toHaveAttribute('data-entering');
	return toasts;
}

test('the stack stands at the bottom until asked otherwise', async ({ page }) => {
	const toasts = await show(page, '/lab/glass');
	await expect.poll(async () => (await toasts.first().boundingBox())!.y).toBeGreaterThan(600);
});

test('at the top it stacks downward', async ({ page }) => {
	const toasts = await show(page, '/lab/glass?toasts=top');
	await expect.poll(async () => Math.round((await toasts.first().boundingBox())!.y)).toBe(16);
	const [front, behind] = await toasts.evaluateAll((nodes) =>
		nodes.slice(0, 2).map((node) => node.getBoundingClientRect().bottom)
	);
	expect(behind).toBeGreaterThan(front);
});

test('at the top a swipe up dismisses the front toast', async ({ page }) => {
	const toasts = await show(page, '/lab/glass?toasts=top');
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
