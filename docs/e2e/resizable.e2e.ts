import { expect, test, type Page } from '@playwright/test';

const splits = [
	{ orientation: 'horizontal', name: 'Side by side', axis: 'x', extent: 'width' },
	{ orientation: 'vertical', name: 'Stacked', axis: 'y', extent: 'height' }
] as const;

async function load(page: Page) {
	await page.goto('/lab/resizable');
	await page.locator('main[data-hydrated]').waitFor();
}

const handle = (page: Page, name: string) => page.getByRole('separator', { name });

async function middle(page: Page, name: string) {
	const box = (await handle(page, name).boundingBox())!;
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

for (const { orientation, name, axis } of splits) {
	test(`${orientation}: the line stays under the pointer in a padded box`, async ({ page }) => {
		await load(page);
		const from = await middle(page, name);
		await page.mouse.move(from.x, from.y);
		await page.mouse.down();
		for (const by of [20, 60, 110, 40, -30, -100]) {
			const to = { ...from, [axis]: from[axis] + by };
			await page.mouse.move(to.x, to.y);
			await expect
				.poll(async () => Math.abs((await middle(page, name))[axis] - to[axis]), {
					message: `moved ${by}px`
				})
				.toBeLessThanOrEqual(1);
		}
		await page.mouse.up();
	});
}

// A panel closed to nothing has no length to measure the shares by.
test('a line at the edge follows the pointer out of it', async ({ page }) => {
	await load(page);
	await handle(page, 'Side by side').press('Home');
	await expect(handle(page, 'Side by side')).toHaveAttribute('aria-valuenow', '0');
	const from = await middle(page, 'Side by side');
	await page.mouse.move(from.x, from.y);
	await page.mouse.down();
	await page.mouse.move(from.x + 80, from.y);
	await expect
		.poll(async () => Math.abs((await middle(page, 'Side by side')).x - (from.x + 80)))
		.toBeLessThanOrEqual(1);
	await page.mouse.up();
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true });

	for (const { orientation, name, axis } of splits) {
		test(`${orientation}: a cancelled drag puts the line back and says so`, async ({ page }) => {
			await load(page);
			const line = handle(page, name);
			const told = page.getByTestId(`told-${orientation}`);
			const from = await middle(page, name);
			const finger = await page.context().newCDPSession(page);
			const touch = (type: 'touchStart' | 'touchMove' | 'touchCancel', by?: number) =>
				finger.send('Input.dispatchTouchEvent', {
					type,
					touchPoints: by === undefined ? [] : [{ ...from, [axis]: from[axis] + by }]
				});

			await touch('touchStart', 0);
			await touch('touchMove', 40);
			await touch('touchMove', 90);
			await expect
				.poll(async () => Number(await line.getAttribute('aria-valuenow')))
				.toBeGreaterThan(60);
			await touch('touchCancel');

			await expect(line).toHaveAttribute('aria-valuenow', '50');
			await expect(line).not.toHaveAttribute('data-dragging');
			await expect(told).toHaveText(/ 50$/);
			expect((await middle(page, name))[axis]).toBeCloseTo(from[axis], 0);
		});
	}
});
