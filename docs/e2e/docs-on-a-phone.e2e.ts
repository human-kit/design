import { expect, test, type Locator, type Page } from '@playwright/test';

// The docs on a phone: the overlays of a demo open over the whole screen, out of the demo's frame,
// the reference tables stack, the theme can be switched, and a select can open the native picker.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

/** The first element after an example's heading that matches the selector. */
const afterHeading = (page: Page, id: string, selector: string) =>
	page.locator(`#${id}`).locator(`xpath=following::*[${selector}][1]`);

/** Whether an ancestor of the element is skipped off screen, as a docs demo block is. */
const deferred = (locator: Locator) =>
	locator.evaluate((node) => {
		for (let parent = node.parentElement; parent; parent = parent.parentElement) {
			if (getComputedStyle(parent).contentVisibility === 'auto') return true;
		}
		return false;
	});

const rect = (locator: Locator) =>
	locator.evaluate((node) => {
		const { left, right, bottom, width } = node.getBoundingClientRect();
		return { left, right, bottom, width };
	});

async function open(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main').first().waitFor();
	await page.waitForLoadState('networkidle');
}

test.describe('on a phone', () => {
	test.use(phone);

	test('joins the arrows of a page in one box, as high as the header buttons', async ({ page }) => {
		await open(page, '/docs/components/button');
		const pages = page.getByRole('toolbar', { name: 'Pages' });
		await expect(pages.getByRole('link')).toHaveCount(2);
		const search = page.getByRole('button', { name: 'Search documentation' });
		const [box, neighbour] = [await pages.boundingBox(), await search.boundingBox()];
		expect(box!.height).toBeCloseTo(neighbour!.height, 0);
	});

	// The select page's demo sits in a deferred block, the case where a fixed child would be placed
	// in it; the settings list's playground sets a width on the popover, which the sheet must not take.
	for (const [path, find, inDeferredBlock] of [
		[
			'/docs/components/select',
			(page: Page) => afterHeading(page, 'sheet', '@role="combobox"'),
			true
		],
		[
			'/docs/components/settings-list',
			(page: Page) => page.locator('main [role="combobox"]').first(),
			false
		]
	] as const) {
		test(`a select's sheet in a demo of ${path} spans the screen at its foot`, async ({ page }) => {
			await open(page, path);
			const trigger = find(page);
			await trigger.scrollIntoViewIfNeeded();
			if (inDeferredBlock) await expect.poll(() => deferred(trigger)).toBe(true);
			// A block that has just come into view draws itself first.
			await page.waitForTimeout(500);
			await trigger.tap();
			const sheet = page.locator('[data-select-sheet]');
			await expect(sheet).toBeVisible();
			await page.waitForTimeout(500);
			const box = await rect(sheet);
			expect(box.width).toBeGreaterThan(390 - 32);
			expect(box.left).toBeLessThan(16);
			expect(box.bottom).toBeGreaterThan(844 - 24);
			expect(box.bottom).toBeLessThanOrEqual(844 + 0.5);
			await expect(sheet.getByRole('heading')).not.toBeEmpty();
		});
	}

	test('a drawer with a bar in a demo spans the screen at its foot', async ({ page }) => {
		await open(page, '/docs/components/drawer');
		const trigger = afterHeading(page, 'bar', '@type="button" and not(@aria-label)');
		await trigger.scrollIntoViewIfNeeded();
		await expect.poll(() => deferred(trigger)).toBe(true);
		await page.waitForTimeout(500);
		await trigger.tap();
		const drawer = page.getByRole('dialog');
		await expect(drawer).toBeVisible();
		await page.waitForTimeout(500);
		const box = await rect(drawer);
		expect(box.width).toBeGreaterThan(390 - 32);
		expect(box.bottom).toBeGreaterThan(844 - 24);
	});

	test('the reference tables stack each row, none of their cells squeezed', async ({ page }) => {
		for (const path of [
			'/docs/touch',
			'/docs/components/select',
			'/docs/theming',
			'/docs/labels'
		]) {
			await open(page, path);
			const narrow = await page.evaluate(() =>
				[...document.querySelectorAll('main td')]
					.filter((cell) => cell.getBoundingClientRect().width < 300)
					.map((cell) => cell.textContent?.trim().slice(0, 40))
			);
			expect(narrow, path).toEqual([]);
			const wide = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(wide, path).toBeLessThanOrEqual(390);
		}
	});

	test('the theme switches from the navigation and stays switched', async ({ page }) => {
		await open(page, '/docs/touch');
		const dark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));
		const before = await dark();
		await page.getByRole('button', { name: 'Open the navigation' }).tap();
		const toggle = page.getByRole('dialog').getByRole('button', { name: 'Dark theme' });
		await expect(toggle).toBeVisible();
		await toggle.tap();
		expect(await dark()).toBe(!before);
		await page.reload();
		await page.locator('main').first().waitFor();
		expect(await dark()).toBe(!before);
	});

	test('a select with native="touch" opens the phone\'s picker', async ({ page }) => {
		await open(page, '/docs/touch');
		const native = page.locator('[data-native-select]').first();
		await expect(native).toBeVisible();
		// The kit's trigger of the same select is not drawn.
		const section = page.locator('section', { has: page.locator('#native-pickers') });
		await expect(section.locator('button[role="combobox"]')).toBeHidden();
		expect(await native.evaluate((node) => node.getBoundingClientRect().height)).toBe(40);
		const select = native.locator('select');
		await expect(select).toHaveAccessibleName('Currency');
		await select.selectOption('eur');
		await expect(native).toContainText('Euro');
		// The root's own control, which the form sends, follows.
		const sent = await page.evaluate(
			() =>
				(
					document.querySelector(
						'[data-select-hidden] select[name="currency"]'
					) as HTMLSelectElement
				).value
		);
		expect(sent).toBe('eur');
	});
});

test.describe('under a mouse', () => {
	test('a select with native="touch" keeps the kit\'s list, native="always" the browser\'s', async ({
		page
	}) => {
		await open(page, '/docs/touch');
		const natives = page.locator('[data-native-select]');
		await expect(natives.nth(0)).toBeHidden();
		await expect(natives.nth(1)).toBeVisible();
		const trigger = page.getByRole('combobox', { name: /Currency/ });
		await trigger.scrollIntoViewIfNeeded();
		await page.waitForTimeout(500);
		await trigger.click();
		await expect(page.getByRole('option', { name: 'Euro' })).toBeVisible();
		expect(await natives.nth(1).evaluate((node) => node.getBoundingClientRect().height)).toBe(26);
	});
});
