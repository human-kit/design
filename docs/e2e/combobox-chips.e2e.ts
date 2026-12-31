import { expect, test, type Page } from '@playwright/test';

// The combobox of several values: its chosen values are the chips of the tags input.

const box = (page: Page, name: string) =>
	page
		.locator('[data-combobox]')
		.filter({ has: page.getByRole('combobox', { name, exact: true }) })
		.first();

async function load(page: Page) {
	await page.goto('/docs/components/combobox');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
}

test('the server already names the chosen values', async ({ request }) => {
	const html = await (await request.get('/docs/components/combobox')).text();
	expect(html).toMatch(
		/data-chip(?:="")?[^>]*>\s*(?:<!--.*?-->)*\s*<span[^>]*>[^<]*(<!--.*?-->)*\s*Blood count/
	);
});

test('values are added and removed as chips', async ({ page }) => {
	await load(page);
	const field = page.getByRole('combobox', { name: 'Studies', exact: true });
	const chips = box(page, 'Studies').locator('[data-chip]');
	await expect(chips).toHaveText(['Blood count', 'Thyroid panel']);
	await field.click();
	await page.getByRole('option', { name: 'Ferritin' }).click();
	await expect(chips).toHaveText(['Blood count', 'Thyroid panel', 'Ferritin']);
	await expect(page.getByRole('listbox')).toBeVisible();
	await field.press('Escape');
	await field.press('Backspace');
	await expect(chips).toHaveText(['Blood count', 'Thyroid panel']);
	await box(page, 'Studies').getByRole('button', { name: 'Remove Blood count' }).click();
	await expect(chips).toHaveText(['Thyroid panel']);
});

test('a press beside the chips opens the list', async ({ page }) => {
	await load(page);
	const content = box(page, 'Studies').locator('[data-chip-input]').locator('..');
	const { width, height } = (await content.boundingBox())!;
	await content.click({ position: { x: width - 4, y: height - 1 } });
	await expect(page.getByRole('listbox')).toBeVisible();
	await expect(page.getByRole('combobox', { name: 'Studies', exact: true })).toBeFocused();
});

test('what is missing is added and chosen', async ({ page }) => {
	await load(page);
	const field = page.getByRole('combobox', { name: 'Health insurers' });
	await field.click();
	await field.pressSequentially('Medicus');
	await page.getByRole('option', { name: 'Add “Medicus”' }).click();
	await expect(box(page, 'Health insurers').locator('[data-chip]')).toHaveText(['Medicus']);
	await expect(field).toHaveValue('');
});

test('at one line it is as tall as the combobox of one value', async ({ page }) => {
	await load(page);
	for (const size of ['sm', 'default', 'lg']) {
		const [one, many] = await Promise.all(
			[`Site, ${size}`, `Sites, ${size}`].map(async (name) =>
				box(page, name)
					.last()
					.evaluate((node) => node.getBoundingClientRect().height)
			)
		);
		expect(many).toBeCloseTo(one, 0);
	}
});
