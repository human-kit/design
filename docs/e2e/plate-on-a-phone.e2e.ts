import { expect, test, type Locator, type Page } from '@playwright/test';

// The landing's plate on a phone, driven by a finger: a tab, the search, the doctors' select
// and the pages each change the table. Every control is tapped at its middle, so whatever is
// drawn there gets the tap, as on a real screen. Its toolbar and the action of its head take
// the small size, the one a dense phone screen uses: 32, not a form's 40.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function tap(page: Page, target: Locator) {
	await target.scrollIntoViewIfNeeded();
	const box = await target.boundingBox();
	if (!box) throw new Error('The control is not drawn');
	await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function load(page: Page) {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	const plate = page.locator('#plate');
	// Hydrated once a tab answers: the server's markup draws the same tabs and ignores a tap.
	const tab = plate.getByRole('tab', { name: /^In cycle/ });
	await expect(async () => {
		await tap(page, tab);
		await expect(tab).toHaveAttribute('aria-selected', 'true', { timeout: 500 });
	}).toPass();
	await tap(page, plate.getByRole('tab', { name: /^All/ }));
	await expect(plate.getByRole('tab', { name: /^All/ })).toHaveAttribute('aria-selected', 'true');
	return plate;
}

/** The rows of the table, without the head's. */
const rows = (plate: Locator) =>
	plate
		.getByRole('grid', { name: 'Patients' })
		.getByRole('row')
		.filter({ has: plate.page().getByRole('gridcell') });
const count = (plate: Locator) => plate.locator('p.tabular-nums').first();

test('a tab, the search, the doctors and the pages each change the table', async ({ page }) => {
	const plate = await load(page);
	await expect(count(plate)).toHaveText('1–7 of 28');

	await tap(page, plate.getByRole('tab', { name: /^Pregnant/ }));
	await expect(count(plate)).toHaveText('1–4 of 4');
	for (const row of await rows(plate).all()) await expect(row).toContainText('Pregnant');
	await tap(page, plate.getByRole('tab', { name: /^All/ }));
	await expect(count(plate)).toHaveText('1–7 of 28');

	const search = plate.getByRole('searchbox', { name: 'Search patients' });
	await tap(page, search);
	await expect(search).toBeFocused();
	await page.keyboard.type('Lucía');
	await expect(rows(plate).first()).toContainText('Lucía');
	await expect(count(plate)).not.toHaveText('1–7 of 28');
	await page.keyboard.press('Control+A');
	await page.keyboard.press('Backspace');
	await expect(count(plate)).toHaveText('1–7 of 28');

	await tap(page, plate.getByRole('combobox', { name: /Doctor/ }));
	const vega = page.getByRole('option', { name: 'Dr. Vega' });
	await expect(vega).toBeVisible();
	await tap(page, vega);
	await expect(plate.getByRole('combobox', { name: /Doctor/ })).toContainText('Dr. Vega');
	await expect(count(plate)).not.toHaveText('1–7 of 28');
	for (const row of await rows(plate).all()) await expect(row).toContainText('Dr. Vega');
	// On a phone the options are in a sheet: it has to be gone before the next one opens.
	await expect(page.getByRole('option')).toHaveCount(0);
	await tap(page, plate.getByRole('combobox', { name: /Doctor/ }));
	await tap(page, page.getByRole('option', { name: 'All doctors' }));
	await expect(count(plate)).toHaveText('1–7 of 28');
	await expect(page.getByRole('option')).toHaveCount(0);

	const first = await rows(plate).first().textContent();
	await tap(page, plate.getByRole('button', { name: 'Next page' }));
	await expect(count(plate)).toHaveText('8–14 of 28');
	await expect(rows(plate).first()).not.toHaveText(first ?? '');
});

test('the head action and the toolbar take the small size', async ({ page }) => {
	const plate = await load(page);
	const height = (target: Locator) =>
		target.evaluate((node) => Math.round(node.getBoundingClientRect().height));
	expect(await height(plate.getByRole('button', { name: 'New patient' }))).toBe(32);
	expect(await height(plate.getByRole('combobox', { name: /Doctor/ }))).toBe(32);
	const search = plate.getByRole('searchbox', { name: 'Search patients' });
	// The box of the field, not the input inside it.
	expect(
		await search.evaluate((node) => Math.round(node.parentElement!.getBoundingClientRect().height))
	).toBe(32);
	// Under 16px iOS zooms the page into a field on focus: the small field keeps it.
	expect(await search.evaluate((node) => getComputedStyle(node).fontSize)).toBe('16px');
});
