import { expect, test, type Page } from '@playwright/test';

// A key of an input method composition belongs to the input method: no handler of the kit acts on
// it. `keyCode` 229 alone is what Safari gives for the key that ends a composition.

const signs = [
	['isComposing', { isComposing: true }],
	['keyCode 229', { keyCode: 229 }]
] as const;

async function load(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main[data-hydrated]').waitFor();
}

for (const [sign, composing] of signs) {
	test(`Ctrl+K of a composition does not open the command palette (${sign})`, async ({ page }) => {
		await load(page, '/lab/keyboard');
		const key = { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true };
		await page.locator('body').dispatchEvent('keydown', { ...key, ...composing });
		// Two frames: a palette that opens is in the page by then.
		await page.evaluate(
			() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
		);
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await page.locator('body').dispatchEvent('keydown', key);
		await expect(page.getByRole('dialog')).toBeVisible();
	});

	test(`Escape of a composition leaves the command palette open (${sign})`, async ({ page }) => {
		await load(page, '/lab/keyboard');
		await page.getByRole('button', { name: 'Find a record' }).click();
		const dialog = page.getByRole('dialog');
		const search = dialog.getByRole('searchbox');
		await search.fill('Ana');
		await search.dispatchEvent('keydown', { key: 'Escape', code: 'Escape', ...composing });
		await expect(search).toHaveValue('Ana');
		await expect(dialog).toBeVisible();
		await search.press('Escape');
		await expect(dialog).toBeHidden();
	});

	test(`Escape of a composition keeps a transfer list search (${sign})`, async ({ page }) => {
		await load(page, '/lab/lists');
		const search = page.getByTestId('transfer-list').getByRole('searchbox').first();
		await search.fill('Date');
		await search.dispatchEvent('keydown', { key: 'Escape', code: 'Escape', ...composing });
		await expect(search).toHaveValue('Date');
		await search.press('Escape');
		await expect(search).toHaveValue('');
	});
}
