import { expect, test, type Page } from '@playwright/test';

// A playground's props on a phone: a settings list under the preview, a row per prop, instead of
// the dock of captions and small buttons that a wide screen gets. A pick opens as a sheet, a flag
// is a switch, and either changes the preview and the code as the dock does.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 900 } };

async function open(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main').first().waitFor();
	await page.waitForLoadState('networkidle');
	const block = page.locator('.doc-block').first();
	await block.scrollIntoViewIfNeeded();
	return block;
}

/** The code the playground prints, read from its panel once it is open. */
async function code(page: Page, block: ReturnType<Page['locator']>) {
	const toggle = block.getByRole('button', { name: 'Code', exact: true });
	if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
	return block.getByRole('region', { name: 'Code' });
}

test.describe('on a phone', () => {
	test.use(phone);

	test('the props are the rows of a settings list, each 40 tall', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const list = block.locator('[data-settings-list]');
		await expect(list).toBeVisible();
		await expect(list).toHaveAttribute('data-variant', 'outline');
		// The dock is not drawn at this width.
		await expect(block.locator('[data-dock-col]').first()).toBeHidden();

		const rows = list.locator('[data-settings-row]');
		await expect(rows.locator('label')).toHaveText([
			'Variant',
			'Size',
			'Look',
			'Sheet',
			'Native',
			'Invalid',
			'Disabled'
		]);
		for (const row of await rows.all()) {
			// The row itself, less the hairline over it (half a pixel, drawn as one at 1x).
			const height = await row.evaluate(
				(node) =>
					node.getBoundingClientRect().height - parseFloat(getComputedStyle(node).borderTopWidth)
			);
			expect(height).toBe(40);
		}
		await expect(list.getByRole('combobox', { name: 'Variant' })).toHaveText(/Default/);
		await expect(list.getByRole('switch', { name: 'Disabled' })).not.toBeChecked();
	});

	test('a pick made in its sheet changes the preview and the code', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const preview = block.getByRole('combobox', { name: 'Currency' });
		const before = await preview.getAttribute('class');

		await block.locator('[data-settings-list]').getByRole('combobox', { name: 'Variant' }).tap();
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		await sheet.getByRole('option', { name: 'Filled' }).tap();
		await expect(sheet).toBeHidden();

		await expect(
			block.locator('[data-settings-list]').getByRole('combobox', { name: 'Variant' })
		).toHaveText(/Filled/);
		await expect(preview).not.toHaveAttribute('class', before ?? '');
		await expect(await code(page, block)).toContainText('<Select.Trigger variant="filled" />');
	});

	test('a flag set with its switch changes the preview and the code', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const flag = block.locator('[data-settings-list]').getByRole('switch', { name: 'Disabled' });
		await flag.tap();
		await expect(flag).toBeChecked();
		await expect(block.getByRole('combobox', { name: 'Currency' })).toBeDisabled();
		await expect(await code(page, block)).toContainText(
			'<Select.Root bind:value items={currencies} disabled>'
		);
	});

	test('a text prop is a field in its row', async ({ page }) => {
		const block = await open(page, '/docs/components/button');
		const field = block.locator('[data-settings-list]').getByRole('textbox', { name: 'Label' });
		await field.fill('Guardar turno');
		await expect(block.getByRole('button', { name: 'Guardar turno' })).toBeVisible();
		await expect(await code(page, block)).toContainText('Guardar turno');
	});
});

test.describe('on a wide screen', () => {
	test.use(desktop);

	test('the props stay in the dock, and no settings list is drawn', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		await expect(block.locator('[data-settings-list]')).toBeHidden();
		const columns = block.locator('[data-dock-col]');
		await expect(columns).toHaveCount(6);
		for (const column of await columns.all()) await expect(column).toBeVisible();
		const dock = columns.first().locator('..');
		await expect(dock).toHaveCSS('display', 'flex');
		await expect(block.getByRole('combobox', { name: 'Variant' })).toBeVisible();
		await expect(block.getByRole('group', { name: 'State' })).toBeVisible();
	});
});
