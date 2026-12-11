import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// A "switch bank" submenu: Menu.SubmenuRoot > Menu.Content flush > Autocomplete with 96 rows. The
// panel's padding is the registry's; where the focus goes on open and whether a pick closes the
// menu are the primitive's, and those two need @human-kit/ui 1.16.0.

const uiPackage = new URL('../node_modules/@human-kit/ui/package.json', import.meta.url);
const uiVersion: string = JSON.parse(readFileSync(uiPackage, 'utf8')).version;
const [major, minor] = uiVersion.split('.').map(Number);
const uiHasEmbeddedLists = major > 1 || (major === 1 && minor >= 16);

async function load(page: Page) {
	await page.goto('/lab/menu');
	await page.locator('main[data-hydrated]').waitFor();
}

async function openSubmenu(page: Page) {
	await page.getByRole('button', { name: 'Account' }).click();
	const account = page.getByRole('menu', { name: 'Account' });
	await expect(account).toBeVisible();
	await expect(account).not.toHaveAttribute('data-entering');
	await account.getByRole('menuitem', { name: 'Switch bank' }).click();
	const submenu = page.getByRole('menu', { name: 'Switch bank' });
	await expect(submenu).toBeVisible();
	await expect(submenu).not.toHaveAttribute('data-entering');
	return submenu;
}

const state = (page: Page) => page.getByTestId('state');

test('a flush panel has no padding of its own: the search sits one inset from its edge', async ({
	page
}) => {
	await load(page);
	const submenu = await openSubmenu(page);
	const padding = await submenu.evaluate((node) => getComputedStyle(node).padding);
	expect(padding).toBe('0px');

	// The search row is inset by the panel pad once (4px), not twice.
	const panel = await submenu.boundingBox();
	const search = await submenu.locator('label:has(input)').boundingBox();
	expect(panel && search).toBeTruthy();
	expect(Math.round(search!.x - panel!.x)).toBe(4);
	expect(Math.round(search!.y - panel!.y)).toBe(4);
});

test.describe('with the primitive of @human-kit/ui 1.16', () => {
	test.skip(!uiHasEmbeddedLists, `@human-kit/ui ${uiVersion} has no embedded-list support yet`);

	test('opening the submenu puts the focus in the search, and typing filters the rows', async ({
		page
	}) => {
		await load(page);
		const submenu = await openSubmenu(page);
		const search = submenu.getByRole('searchbox', { name: 'Search banks' });
		await expect(search).toBeFocused();
		await expect(submenu.getByRole('option')).toHaveCount(96);

		await page.keyboard.type('pru');
		await expect(search).toHaveValue('pru');
		await expect(submenu.getByRole('option')).toHaveText(['Prudential']);
	});

	test('the keyboard opens the submenu into the search and Enter picks and closes all', async ({
		page
	}) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'Account' });
		await trigger.focus();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowRight');
		const submenu = page.getByRole('menu', { name: 'Switch bank' });
		await expect(submenu.getByRole('searchbox', { name: 'Search banks' })).toBeFocused();

		await page.keyboard.type('pr');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(state(page)).toContainText('bank=Prosperity');
		await expect(trigger).toBeFocused();
	});

	test('a click on a row picks it and closes the whole menu', async ({ page }) => {
		await load(page);
		const submenu = await openSubmenu(page);
		await page.keyboard.type('pru');
		await submenu.getByRole('option', { name: 'Prudential' }).click();
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(state(page)).toContainText('bank=Prudential');
		await expect(page.getByRole('button', { name: 'Account' })).toBeFocused();
	});

	test('Left moves the caret in a filled search and goes back from an empty one', async ({
		page
	}) => {
		await load(page);
		const submenu = await openSubmenu(page);
		const search = submenu.getByRole('searchbox', { name: 'Search banks' });
		await page.keyboard.type('pru');
		await page.keyboard.press('ArrowLeft');
		await expect(submenu).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(search).toHaveValue('');
		await page.keyboard.press('ArrowLeft');
		await expect(submenu).toBeHidden();
		await expect(page.getByRole('menuitem', { name: 'Switch bank' })).toBeFocused();
	});
});
