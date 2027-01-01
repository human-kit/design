import { expect, test, type Page } from '@playwright/test';

// The two rails of the docs, as drawers on a phone: their rows wash away at both ends with Scroll
// Edge. On glass the rows fade on their own, as a wash there is a band of flat colour.

test.use({ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true });

const drawers = ['Open the navigation', 'On this page'];

async function open(page: Page, button: string, glass: boolean) {
	await page.addInitScript(
		(on) => localStorage.setItem('theme-flags', on ? '{"material":"glass"}' : '{}'),
		glass
	);
	await page.goto('/docs/components/reasoning');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	await page.getByRole('button', { name: button }).tap();
	await expect(page.getByRole('dialog')).toBeVisible();
	return page.getByRole('dialog').locator(':has(> [data-scroll-edge])');
}

for (const button of drawers) {
	test(`${button}: the edges stand at both ends of the rows`, async ({ page }) => {
		const body = await open(page, button, false);
		await body.evaluate((node) => node.scrollTo(0, 100));
		const gaps = () =>
			body.evaluate((node) => {
				const box = node.getBoundingClientRect();
				const effect = (side: string) =>
					node
						.querySelector(`[data-scroll-edge="${side}"] > [data-scroll-edge-effect]`)!
						.getBoundingClientRect();
				return [
					Math.round(effect('top').top - box.top),
					Math.round(box.bottom - effect('bottom').bottom)
				];
			});
		await expect.poll(gaps).toEqual([0, 0]);
	});

	test(`${button}: on glass the rows fade and no wash is drawn`, async ({ page }) => {
		const body = await open(page, button, true);
		await expect(body.locator('[data-scroll-edge-effect]').first()).toBeHidden();
		const past = () =>
			body.evaluate((node) => {
				const style = getComputedStyle(node);
				return ['above', 'below'].map((side) =>
					Number(style.getPropertyValue(`--scroll-edge-${side}`))
				);
			});
		await body.evaluate((node) => node.scrollTo(0, 0));
		await expect.poll(past).toEqual([0, 1]);
		await body.evaluate((node) => node.scrollTo(0, 100));
		await expect.poll(past).toEqual([1, 1]);
		await body.evaluate((node) => node.scrollTo(0, node.scrollHeight));
		await expect.poll(past).toEqual([1, 0]);
	});
}
