import { expect, test, type Locator, type Page } from '@playwright/test';

// A modal (dialog, drawer) marks everything outside it inert and aria-hidden. A panel opened from
// one of its fields is portalled to the body, outside the modal, and must be left out of that
// hide: else its options are inert, a click on them falls through to the page and closes the
// modal. HILO met it with a select in a dialog.

/** Whether the element, or one of its ancestors, is hidden by a modal. */
async function isHidden(locator: Locator) {
	return locator.evaluate((node) => node.closest('[inert], [aria-hidden="true"]') !== null);
}

async function load(page: Page) {
	await page.goto('/lab/overlays');
	await page.locator('main[data-hydrated]').waitFor();
}

async function openDialog(page: Page) {
	await load(page);
	await page.getByRole('button', { name: 'Open dialog' }).click();
	const dialog = page.getByRole('dialog', { name: 'Overlays in a dialog' });
	await expect(dialog).toBeVisible();
	// A click while it slides in can miss what it aims at.
	await expect(dialog).not.toHaveAttribute('data-entering');
	// The modal hides the page outside it a frame after it opens.
	await expect
		.poll(() => isHidden(page.getByRole('button', { name: 'Open drawer', includeHidden: true })))
		.toBe(true);
	return dialog;
}

test('a select in a dialog opens, picks and leaves the dialog open', async ({ page }) => {
	const dialog = await openDialog(page);
	await dialog.getByRole('combobox', { name: 'Currency' }).click();
	const option = page.getByRole('option', { name: 'Euro' });
	await expect(option).toBeVisible();
	expect(await isHidden(option)).toBe(false);
	await option.click();

	await expect(dialog).toBeVisible();
	await expect(dialog.getByTestId('state')).toContainText('eur');
});

test('a combobox in a dialog opens, picks and leaves the dialog open', async ({ page }) => {
	const dialog = await openDialog(page);
	await dialog.getByRole('combobox', { name: 'Doctor' }).click();
	await page.keyboard.press('ArrowDown');
	const option = page.getByRole('option', { name: 'Dr. Luis Ortega' });
	await expect(option).toBeVisible();
	expect(await isHidden(option)).toBe(false);
	await option.click();

	await expect(dialog).toBeVisible();
	await expect(dialog.getByTestId('state')).toContainText('ortega');
});

test('a menu in a dialog runs its action and leaves the dialog open', async ({ page }) => {
	const dialog = await openDialog(page);
	await dialog.getByRole('button', { name: 'Actions' }).click();
	const item = page.getByRole('menuitem', { name: 'Edit' });
	await expect(item).toBeVisible();
	expect(await isHidden(item)).toBe(false);
	await item.click();

	await expect(dialog).toBeVisible();
	await expect(dialog.getByTestId('state')).toContainText('edit');
});

test('a popover in a dialog stays reachable', async ({ page }) => {
	const dialog = await openDialog(page);
	await dialog.getByRole('button', { name: 'Adjust dose' }).click();
	const save = page.getByRole('button', { name: 'Save dose' });
	await expect(save).toBeVisible();
	expect(await isHidden(save)).toBe(false);
	await save.click();
	await expect(dialog).toBeVisible();
});

for (const [name, button] of [
	['date picker', 'Choose a date'],
	['date range picker', 'Choose dates'],
	['time picker', 'Choose a time']
] as const) {
	test(`a ${name} in a dialog opens a panel that stays reachable`, async ({ page }) => {
		const dialog = await openDialog(page);
		await dialog.getByRole('button', { name: button }).click();
		// The panel is a dialog of its own; a hidden one has no role to find.
		const panels = page.getByRole('dialog');
		await expect(panels).toHaveCount(2);
		const panel = panels.last();
		expect(await isHidden(panel)).toBe(false);
		// A calendar's arrow, or the time wheel's hours.
		await panel.getByRole('button').or(panel.getByRole('spinbutton')).first().click();
		await expect(dialog).toBeVisible();
	});
}

test('a tooltip in a dialog is not hidden', async ({ page }) => {
	const dialog = await openDialog(page);
	await dialog.getByRole('button', { name: 'Print' }).hover();
	const tooltip = page.getByRole('tooltip');
	await expect(tooltip).toBeVisible();
	expect(await isHidden(tooltip)).toBe(false);
});

test('a select in a drawer opens, picks and leaves the drawer open', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Open drawer' }).click();
	const drawer = page.getByRole('dialog', { name: 'Overlays in a drawer' });
	await expect(drawer).toBeVisible();
	await expect(drawer).not.toHaveAttribute('data-entering');
	await expect
		.poll(() => isHidden(page.getByRole('button', { name: 'Open dialog', includeHidden: true })))
		.toBe(true);

	await drawer.getByRole('combobox', { name: 'Drawer currency' }).click();
	const option = page.getByRole('option', { name: 'US dollar' });
	await expect(option).toBeVisible();
	expect(await isHidden(option)).toBe(false);
	await option.click();

	await expect(drawer).toBeVisible();
	await expect(drawer).not.toHaveAttribute('data-entering');
	await expect(drawer.getByTestId('drawer-state')).toContainText('usd');
});

test('the fixture renders on the server and hydrates without a mismatch', async ({
	page,
	request
}) => {
	const html = await (await request.get('/lab/overlays')).text();
	expect(html).toContain('Open dialog');
	const warnings: string[] = [];
	page.on('console', (message) => {
		if (message.type() === 'warning' || message.type() === 'error') warnings.push(message.text());
	});
	await load(page);
	expect(warnings.filter((text) => /hydrat/i.test(text))).toEqual([]);
});
