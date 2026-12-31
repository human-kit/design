import { expect, test } from '@playwright/test';

// Right to left, set in the server's HTML so nothing is measured before the direction is known.

test.beforeEach(async ({ page }) => {
	await page.route('**/lab/small-screens', async (route) => {
		const response = await route.fetch();
		const body = (await response.text()).replace('<html', '<html dir="rtl"');
		await route.fulfill({ response, body });
	});
	await page.goto('/lab/small-screens');
	await page.locator('main[data-hydrated]').waitFor();
});

test("a switch's thumb stays on its rail, at the end when on", async ({ page }) => {
	const switches = page.getByTestId('switches').getByRole('switch');
	await expect(switches).toHaveCount(6);
	for (const control of await switches.all()) {
		const { checked, left, right } = await control.evaluate((node) => {
			const rail = node.getBoundingClientRect();
			const thumb = node.querySelector('span')!.getBoundingClientRect();
			return {
				checked: node.getAttribute('aria-checked') === 'true',
				left: thumb.left - rail.left,
				right: rail.right - thumb.right
			};
		});
		expect(checked ? left : right).toBeCloseTo(2, 0);
		expect(checked ? right : left).toBeGreaterThan(10);
	}
});
