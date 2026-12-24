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
	// The next tap, with nothing open, acts.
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
