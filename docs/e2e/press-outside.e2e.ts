import { expect, test, type Locator, type Page } from '@playwright/test';

// A press outside an open overlay only dismisses it (@human-kit/ui 1.19): the button or the link
// under the finger must not act as well. On a phone the menu covers much of the screen, and a tap
// meant to close it would otherwise print, navigate or open something by surprise.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

/**
 * The middle of a control, read before the menu opens: on a phone the menu is an action sheet,
 * modal, which hides the page from the accessibility tree.
 */
async function middle(target: Locator) {
	const box = await target.boundingBox();
	if (!box) throw new Error('The control is not drawn');
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function load(page: Page) {
	await page.goto('/lab/press-outside');
	await page.locator('main[data-hydrated]').waitFor();
}

async function openMenu(page: Page) {
	await page.getByRole('button', { name: 'Actions' }).tap();
	const menu = page.getByRole('menu', { name: 'Actions' });
	await expect(menu).toBeVisible();
	await expect(menu).not.toHaveAttribute('data-entering');
	return menu;
}

test('a tap on a button outside an open menu closes the menu only', async ({ page }) => {
	await load(page);
	const print = await middle(page.getByRole('button', { name: 'Print the receipt' }));
	const menu = await openMenu(page);
	// The finger lands on the curtain of the sheet, over the button.
	await page.touchscreen.tap(print.x, print.y);

	await expect(menu).toBeHidden();
	await expect(page.getByTestId('state')).toHaveText('printed 0, ran none');
	// The next tap, with nothing open, acts. Once the sheet is gone: sooner, it is a double tap.
	await expect(page.locator('[data-drawer-content]')).toHaveCount(0);
	await page.getByRole('button', { name: 'Print the receipt' }).tap();
	await expect(page.getByTestId('state')).toHaveText('printed 1, ran none');
});

test('a tap on a link outside an open menu closes the menu only', async ({ page }) => {
	await load(page);
	const history = await middle(page.getByRole('link', { name: 'See the history' }));
	const menu = await openMenu(page);
	await page.touchscreen.tap(history.x, history.y);

	await expect(menu).toBeHidden();
	expect(new URL(page.url()).hash).toBe('');
});

// The curtain of a sheet on its way out lets presses through, for a tap meant for the page. A
// double tap is not that: its second tap would press whatever happens to be under the first.
test('a double tap that closes the sheet presses nothing under it', async ({ page }) => {
	await load(page);
	const print = await middle(page.getByRole('button', { name: 'Print the receipt' }));
	const menu = await openMenu(page);
	await page.touchscreen.tap(print.x, print.y);
	await page.touchscreen.tap(print.x, print.y);

	await expect(menu).toBeHidden();
	await expect(page.getByTestId('state')).toHaveText('printed 0, ran none');
	// Only that tap is dropped: with the sheet gone, the same button answers the next one.
	await expect(page.locator('[data-drawer-content]')).toHaveCount(0);
	await page.touchscreen.tap(print.x, print.y);
	await expect(page.getByTestId('state')).toHaveText('printed 1, ran none');
});

// Not only its click: a library for gestures reads the touch, and an app may listen for two.
test('a dropped second tap reaches the page with no event of its own', async ({ page }) => {
	await load(page);
	const button = page.getByRole('button', { name: 'Print the receipt' });
	await button.evaluate((node) => {
		const seen: string[] = [];
		Object.assign(window, { seen });
		const note = (event: Event) => seen.push(event.type);
		for (const type of ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click']) {
			node.addEventListener(type, note);
		}
		// A double click has the nearest box of the two taps for its target.
		document.addEventListener('dblclick', note);
	});
	const seen = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
	const print = await middle(button);
	const menu = await openMenu(page);
	await page.touchscreen.tap(print.x, print.y);
	await page.touchscreen.tap(print.x, print.y);

	await expect(menu).toBeHidden();
	await expect(page.locator('[data-drawer-content]')).toHaveCount(0);
	expect(await seen()).toEqual([]);
	// The next tap is a whole one again.
	await page.touchscreen.tap(print.x, print.y);
	await expect.poll(seen).toContain('click');
	expect(await seen()).toEqual(
		expect.arrayContaining(['pointerdown', 'touchstart', 'pointerup', 'touchend'])
	);
});

test('a tap elsewhere while the sheet leaves reaches the page', async ({ page }) => {
	await load(page);
	const print = await middle(page.getByRole('button', { name: 'Print the receipt' }));
	const menu = await openMenu(page);
	// Read once the sheet stands still: mid-way the Cancel is not where it will be.
	const sheet = page.locator('[data-drawer-content]');
	await expect.poll(() => sheet.evaluate((node) => node.getAnimations().length)).toBe(0);
	const cancel = await middle(page.getByRole('menuitem', { name: 'Cancel' }));
	await page.touchscreen.tap(cancel.x, cancel.y);
	await page.touchscreen.tap(print.x, print.y);

	await expect(menu).toBeHidden();
	await expect(page.getByTestId('state')).toHaveText('printed 1, ran none');
});
