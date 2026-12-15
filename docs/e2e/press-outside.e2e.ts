import { expect, test, type Page } from '@playwright/test';

// A press outside an open overlay only dismisses it (@human-kit/ui 1.19): the button or the link
// under the finger must not act as well. On a phone the menu covers much of the screen, and a tap
// meant to close it would otherwise print, navigate or open something by surprise.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function openMenu(page: Page) {
	await page.goto('/lab/press-outside');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('button', { name: 'Actions' }).tap();
	const menu = page.getByRole('menu', { name: 'Actions' });
	await expect(menu).toBeVisible();
	await expect(menu).not.toHaveAttribute('data-entering');
	return menu;
}

test('a tap on a button outside an open menu closes the menu only', async ({ page }) => {
	const menu = await openMenu(page);
	await page.getByRole('button', { name: 'Print the receipt' }).tap();

	await expect(menu).toBeHidden();
	await expect(page.getByTestId('state')).toHaveText('printed 0, ran none');
	// The next tap, with nothing open, acts.
	await page.getByRole('button', { name: 'Print the receipt' }).tap();
	await expect(page.getByTestId('state')).toHaveText('printed 1, ran none');
});

test('a tap on a link outside an open menu closes the menu only', async ({ page }) => {
	const menu = await openMenu(page);
	await page.getByRole('link', { name: 'See the history' }).tap();

	await expect(menu).toBeHidden();
	expect(new URL(page.url()).hash).toBe('');
});
