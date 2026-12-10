import { expect, test, type Locator, type Page } from '@playwright/test';

// A list draws each of its rows once: one option per id, and one lit row. A combobox given both
// `items` and static `Combobox.Item` rows drew the rows once per item, five copies of five rows,
// the focused one lit in each copy.

async function options(list: Locator) {
	return list.getByRole('option').evaluateAll((nodes) =>
		nodes.map((node) => ({
			id: node.id || node.textContent?.trim() || '',
			focused: node.hasAttribute('data-focused')
		}))
	);
}

async function expectOnce(list: Locator, count: number) {
	await expect(list.getByRole('option').first()).toBeVisible();
	const rows = await options(list);
	expect(rows).toHaveLength(count);
	expect(new Set(rows.map((row) => row.id)).size).toBe(count);
	expect(rows.filter((row) => row.focused).length).toBeLessThanOrEqual(1);
}

async function openCombobox(page: Page, name: string) {
	const input = page.getByRole('combobox', { name });
	await input.click();
	await page.keyboard.press('ArrowDown');
	const list = page.getByRole('listbox').filter({ visible: true }).last();
	await expect(list).toBeVisible();
	return list;
}

test.describe('the combobox', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/lab/lists');
		await page.locator('main[data-hydrated]').waitFor();
	});

	test('draws static rows once when it is also given items', async ({ page }) => {
		await expect(page.getByRole('combobox', { name: 'Static doctor' })).toHaveValue(
			'Dr. Marta Castro'
		);
		const list = await openCombobox(page, 'Static doctor');
		await expectOnce(list, 5);
		await page.keyboard.press('ArrowDown');
		await expectOnce(list, 5);
		// The filter still narrows the static rows.
		await page.getByRole('combobox', { name: 'Static doctor' }).fill('Roj');
		await expect(list.getByRole('option')).toHaveText(['Dr. Sofía Rojas']);
	});

	test('draws a row snippet once per item', async ({ page }) => {
		const list = await openCombobox(page, 'Row doctor');
		await expectOnce(list, 5);
		await page.getByRole('combobox', { name: 'Row doctor' }).fill('Or');
		await expect(list.getByRole('option')).toHaveText(['Dr. Luis Ortega']);
	});
});

test('the docs lists draw each row once', async ({ page }) => {
	// The combobox playground: static rows and items.
	await page.goto('/docs/components/combobox', { waitUntil: 'networkidle' });
	const combobox = page.locator('.doc-block').getByRole('combobox').first();
	await combobox.click();
	await page.keyboard.press('ArrowDown');
	await expectOnce(page.getByRole('listbox').filter({ visible: true }).last(), 5);
	await page.keyboard.press('Escape');

	await page.goto('/docs/components/select', { waitUntil: 'networkidle' });
	await page.locator('.doc-block').locator('button[aria-haspopup=listbox]').first().click();
	const select = page.getByRole('listbox').filter({ visible: true }).last();
	await expect(select).toBeVisible();
	const selectRows = await options(select);
	expect(new Set(selectRows.map((row) => row.id)).size).toBe(selectRows.length);

	for (const path of ['/docs/components/listbox', '/docs/components/autocomplete']) {
		await page.goto(path, { waitUntil: 'networkidle' });
		const list = page.locator('.doc-block').getByRole('listbox').first();
		await expect(list.getByRole('option').first()).toBeVisible();
		const rows = await options(list);
		expect(new Set(rows.map((row) => row.id)).size, path).toBe(rows.length);
	}
});
