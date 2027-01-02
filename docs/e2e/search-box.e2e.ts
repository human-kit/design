import { expect, test, type Locator, type Page } from '@playwright/test';

// Every search box is filled, as the fields are. The ones at the head of a panel had no box.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function load(page: Page, path: string) {
	await page.goto(path);
	await page.waitForFunction(
		() =>
			!!document.querySelector('main[data-hydrated]') ||
			'hydrated' in document.documentElement.dataset
	);
}

/** The box around a search's input, and the grey of a filled field. */
async function filled(input: Locator) {
	await expect(input).toBeVisible();
	const [box, field] = await input.evaluate((node) => {
		const probe = document.createElement('div');
		probe.className = 'bg-field';
		document.body.append(probe);
		const grey = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return [getComputedStyle(node.closest('label')!).backgroundColor, grey];
	});
	expect(field).not.toBe('rgba(0, 0, 0, 0)');
	expect(box).toBe(field);
}

for (const form of ['sheet', 'dialog']) {
	test(`the search of a combobox's ${form} is filled`, async ({ page }) => {
		await load(page, '/lab/picker-forms');
		await page.getByRole('combobox', { name: `City ${form}` }).tap();
		await filled(page.getByRole('dialog').getByRole('combobox'));
	});

	test(`the search of an autocomplete's ${form} is filled`, async ({ page }) => {
		await load(page, '/lab/picker-forms');
		await page.getByRole('button', { name: `Add a test ${form}` }).tap();
		await filled(page.getByRole('dialog').getByRole('searchbox'));
	});
}

test("the search of the command palette is filled, and so is the documentation's", async ({
	page
}) => {
	await load(page, '/docs/components/command-palette');
	await page.getByRole('button', { name: 'Open the palette' }).tap();
	await filled(page.getByRole('dialog').getByRole('combobox'));

	await load(page, '/docs/components/button');
	await page
		.getByRole('button', { name: /search/i })
		.first()
		.tap();
	await filled(page.getByRole('combobox', { name: 'Search documentation' }));
});
