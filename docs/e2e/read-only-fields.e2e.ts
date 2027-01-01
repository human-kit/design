import { expect, test, type Page } from '@playwright/test';

/*
 * A read-only field shows a value. Nothing on it may offer to change it, and every part draws the
 * state as the input does. /lab/surfaces draws each part read-only in each look.
 */

const LOOKS = ['outline', 'filled', 'ghost', 'underline'] as const;

/** The marks that open a list or a panel, clear a value or step it. */
const ACTIONS = ['chevrons-up-down', 'chevron-down', 'x', 'minus', 'plus', 'calendar', 'clock']
	.map((name) => `svg.lucide-${name}`)
	.join();

const readOnly = (page: Page, part: string, look: string) =>
	page
		.locator(`section#${part} [data-look="${look}"] > div`)
		.filter({ has: page.locator(':scope > span:text-is("read-only")') })
		.first();

async function load(page: Page, path: string) {
	await page.goto(path);
	await page.locator('[data-hydrated-sheet]').waitFor();
}

test('a read-only field shows no mark that would change it', async ({ page }) => {
	// The sheet draws every part in every state: slow to load and to walk.
	test.slow();
	await load(page, '/lab/surfaces?all');
	for (const part of [
		'select',
		'combobox',
		'number-field',
		'search-field',
		'tags-input',
		'date-picker',
		'date-range-picker',
		'time-picker'
	]) {
		for (const look of LOOKS) {
			const cell = readOnly(page, part, look);
			await expect(cell, `${part} ${look}`).toBeVisible();
			await expect(cell.locator(ACTIONS).filter({ visible: true }), `${part} ${look}`).toHaveCount(
				0
			);
		}
	}
});

test('a read-only date field is drawn as a read-only input', async ({ page }) => {
	// The sheet draws every part in every state: slow to load and to walk.
	test.slow();
	await load(page, '/lab/surfaces?all');
	for (const look of LOOKS) {
		const drawn = (part: string) =>
			readOnly(page, part, look)
				.locator('.field-box')
				.first()
				.evaluate((node) => {
					const style = getComputedStyle(node);
					return `${style.backgroundColor} | ${style.boxShadow}`;
				});
		const input = await drawn('input');
		await expect.poll(() => drawn('date-picker'), look).toBe(input);
		await expect.poll(() => drawn('date-range-picker'), look).toBe(input);
	}
});

test('a read-only colour picker says so on its field and has no eye dropper', async ({ page }) => {
	await page.goto('/docs/components/color-picker');
	const hex = page.getByRole('textbox', { name: 'Hex' }).first();
	const field = hex.locator('xpath=..');
	const dropper = page.locator('[data-color-picker-eye-dropper]').first();
	await expect(dropper).toBeVisible();
	await expect(field).not.toHaveAttribute('data-readonly');

	await page.getByRole('button', { name: 'Readonly', exact: true }).first().click();
	await expect(field).toHaveAttribute('data-readonly', 'true');
	await expect(dropper).toBeHidden();
});
