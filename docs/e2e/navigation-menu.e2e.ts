import { expect, test, type Page } from '@playwright/test';

async function load(page: Page) {
	await page.goto('/lab/navigation-menu');
	await page.locator('main[data-hydrated]').waitFor();
}

function parts(page: Page, scope: string) {
	const root = page.getByTestId(scope);
	return {
		treatments: root.getByRole('button', { name: 'Treatments' }),
		clinic: root.getByRole('button', { name: 'Clinic' }),
		viewport: root.locator('[data-navigation-menu-viewport]'),
		indicator: root.locator('[data-navigation-menu-indicator]'),
		bar: root.locator('nav')
	};
}

const rect = (locator: ReturnType<Page['locator']>) =>
	locator.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);

for (const variant of ['ghost', 'outline']) {
	test(`the ${variant} panel stands under the bar and slides to the next name`, async ({
		page
	}) => {
		await load(page);
		const { treatments, clinic, viewport, indicator, bar } = parts(page, variant);
		await treatments.hover();
		await expect(viewport.getByRole('link', { name: /FIV/ })).toBeVisible();
		await expect
			.poll(async () => Math.round((await rect(viewport)).top - (await rect(bar)).bottom))
			.toBe(6);
		await clinic.hover();
		await expect(viewport.getByRole('link', { name: 'Team' })).toBeVisible();
		await expect.poll(async () => (await rect(indicator)).x).toBe((await rect(clinic)).x);
		// The box lands on whole pixels, the name need not.
		await expect
			.poll(async () => Math.abs((await rect(viewport)).x - (await rect(clinic)).x))
			.toBeLessThan(1);
	});
}

test('the corners of the panel run parallel to those of its rows', async ({ page }) => {
	await load(page);
	const { treatments, viewport } = parts(page, 'ghost');
	await treatments.click();
	const row = viewport.getByRole('link', { name: /FIV/ });
	const radius = (node: Element) => parseFloat(getComputedStyle(node).borderTopLeftRadius);
	const inset = await viewport.evaluate((node) => parseFloat(getComputedStyle(node).paddingLeft));
	expect(await viewport.evaluate(radius)).toBe((await row.evaluate(radius)) + inset);
});

test('the keys open a panel and give the focus back', async ({ page }) => {
	await load(page);
	const { treatments, viewport } = parts(page, 'ghost');
	await treatments.focus();
	await page.keyboard.press('ArrowDown');
	await expect(viewport.getByRole('link', { name: /FIV/ })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(treatments).toBeFocused();
	await expect(viewport).toBeHidden();
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

	test('a tap opens the panel in a sheet inside the screen', async ({ page }) => {
		await load(page);
		const { treatments } = parts(page, 'outline');
		await treatments.tap();
		const sheet = page.getByRole('dialog');
		await expect(sheet.getByRole('link', { name: /FIV/ })).toBeVisible();
		const box = await rect(sheet);
		expect(box.left).toBeGreaterThanOrEqual(0);
		expect(box.right).toBeLessThanOrEqual(390);
	});
});

test('with no script the pointer or the focus on a name shows its panel', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto('/lab/navigation-menu');
	const { treatments } = parts(page, 'ghost');
	const link = page.getByTestId('ghost').getByRole('link', { name: /FIV/ });
	await expect(link).toBeHidden();
	await treatments.hover();
	await expect(link).toBeVisible();
	await page.mouse.move(600, 600);
	await expect(link).toBeHidden();
	await treatments.focus();
	await page.keyboard.press('Tab');
	await expect(link).toBeFocused();
	await context.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	await parts(page, 'ghost').treatments.click();
	await parts(page, 'ghost').clinic.click();
	expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test('a name opens a sheet, which drills back to the list of names', async ({ page }) => {
		await page.goto('/lab/new/navigation-menu');
		await page.locator('main[data-hydrated]').waitFor();
		await page.getByRole('button', { name: 'Treatments' }).tap();
		const sheet = page.getByRole('dialog');
		await expect(sheet.getByRole('link', { name: /Egg freezing/ })).toBeVisible();
		await sheet.getByRole('button', { name: 'Menu', exact: true }).tap();
		await sheet.getByRole('button', { name: 'Clinic' }).tap();
		await expect(sheet.getByRole('link', { name: /Laboratory/ })).toBeVisible();
		await sheet.getByRole('button', { name: 'Done' }).tap();
		await expect(sheet).toHaveCount(0);
	});
});
