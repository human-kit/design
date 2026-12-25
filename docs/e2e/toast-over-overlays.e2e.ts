import { expect, test, type Locator, type Page } from '@playwright/test';

// A toast says what just happened, often to something open ("Could not save" from a dialog): it
// stands above every layer of dialogs and drawers.

const PATH = '/lab/theme-flags';
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

/** Whether the element is what a press on its middle would reach. */
function onTop(locator: Locator) {
	return locator.evaluate((element) => {
		const box = element.getBoundingClientRect();
		const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
		return element.contains(hit);
	});
}

async function raise(page: Page, host: 'stack' | 'sheet') {
	await page.goto(PATH);
	await page.locator('main[data-hydrated]').waitFor();
	await page.locator(`[data-showcase-trigger=${host}]`).click();
	const panel = page.locator('[data-dialog-content], [data-drawer-content]');
	await expect(panel).toBeVisible();
	if (host === 'stack') await page.getByRole('button', { name: 'Notify' }).click();
	else await page.locator('[data-showcase-trigger=sheet-toast]').click();
	const toast = page.locator('[data-toast-root]');
	await expect(toast).toBeVisible();
	// Once it has risen into place.
	await page.waitForTimeout(600);
	return { panel, toast };
}

const hosts = [
	['stack', 'an open dialog'],
	['sheet', 'a drawer']
] as const;

for (const [name, options] of [
	['a desktop', { viewport: { width: 1280, height: 800 } }],
	['a phone', phone]
] as const) {
	test.describe(`a toast on ${name}`, () => {
		test.use(options);

		for (const [host, what] of hosts) {
			test(`raised from ${what} stands on top of it`, async ({ page }) => {
				const { toast } = await raise(page, host);
				expect(await onTop(toast)).toBe(true);
				expect(await onTop(toast.getByRole('button', { name: 'Close' }))).toBe(true);
			});

			// The primitive's click-outside takes a press on a toast for one outside the panel: its
			// portal comes before the panel's in <body>. It closes the panel and eats the press.
			// To be fixed in @human-kit/ui.
			test.fixme(`raised from ${what} closes on its own, and leaves it open`, async ({ page }) => {
				const { panel, toast } = await raise(page, host);
				await toast.getByRole('button', { name: 'Close' }).click();
				await expect(toast).toHaveCount(0);
				await page.waitForTimeout(400);
				await expect(panel).toBeVisible();
			});
		}
	});
}

test.describe('a toast swiped off a sheet', () => {
	test.use(phone);

	for (const [host, what] of hosts) {
		test(`goes, and leaves ${what} open`, async ({ page }) => {
			const { panel, toast } = await raise(page, host);
			const box = (await toast.boundingBox())!;
			const session = await page.context().newCDPSession(page);
			const touch = (type: string, x?: number) =>
				session.send('Input.dispatchTouchEvent', {
					type: type as 'touchStart',
					touchPoints: x === undefined ? [] : [{ x, y: box.y + 20 }]
				});
			await touch('touchStart', box.x + 100);
			for (let i = 1; i <= 8; i++) await touch('touchMove', box.x + 100 + i * 32);
			await touch('touchEnd');
			await expect(toast).toHaveCount(0);
			await expect(panel).toBeVisible();
		});
	}
});
