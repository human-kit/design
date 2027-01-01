import { expect, test, type Locator, type Page } from '@playwright/test';

// The phone's own patterns: a settings list, a select whose options open in a sheet, and a drawer
// with a bar at its top instead of a footer. The lab page lays them out; `?open=` opens one.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page, query = '') {
	await page.goto(`/lab/settings${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

const height = (locator: Locator) =>
	locator.evaluate((node) => Math.round(node.getBoundingClientRect().height * 10) / 10);

const settings = (page: Page) => page.locator('[data-family="settings-outline"]');
const row = (page: Page, label: string) =>
	settings(page).locator('[data-settings-row]').filter({ hasText: label }).first();

test.describe('under a mouse', () => {
	test('a settings row is a section row, 32px', async ({ page }) => {
		await load(page, '?variant=outline');
		expect(await height(row(page, 'Remind by email'))).toBe(32);
	});

	test('a select with sheet="touch" opens its popover', async ({ page }) => {
		await load(page);
		await page.locator('[data-family="form"]').getByRole('combobox').click();
		await expect(page.getByRole('option', { name: 'Euro' })).toBeVisible();
		await expect(page.locator('[data-select-sheet]')).toHaveCount(0);
	});

	test("a select's own sheet bar, actions and footer draw nothing in a popover", async ({
		page
	}) => {
		await load(page);
		await page.locator('[data-family="custom-sheet"]').getByRole('combobox').click();
		await expect(page.getByRole('option', { name: 'Euro' })).toBeVisible();
		await expect(page.locator('[data-select-sheet]')).toHaveCount(0);
		await expect(page.locator('[data-drawer-bar]')).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
		await expect(page.getByTestId('custom-sheet-footer')).toHaveCount(0);
		await expect(page.getByText('Rates update every morning.')).toHaveCount(0);
	});
});

test.describe('on a touch device', () => {
	test.use(phone);

	test('a settings row is 40px, and grows with a description', async ({ page }) => {
		await load(page, '?variant=outline');
		expect(await height(row(page, 'Remind by email'))).toBe(40);
		expect(await height(row(page, 'Name'))).toBe(40);
		expect(await height(row(page, 'HIV'))).toBe(40);
		expect(await height(row(page, 'Show prices on the agenda'))).toBeGreaterThan(40);
	});

	test('a switch ends its row, a checkbox leads it, on the line of the label', async ({ page }) => {
		await load(page, '?variant=outline');
		const geometry = (label: string, role: 'switch' | 'checkbox') =>
			row(page, label).evaluate((node, role) => {
				const box = node.getBoundingClientRect();
				const control = node.querySelector(`[role=${role}]`)!.getBoundingClientRect();
				const text = node.querySelector('label')!.getBoundingClientRect();
				return {
					start: Math.round(control.left - box.left),
					end: Math.round(box.right - control.right),
					// The control's centre against the label's first line.
					offset: Math.round(control.top + control.height / 2 - (text.top + 11))
				};
			}, role);
		const toggle = await geometry('Show prices on the agenda', 'switch');
		expect(toggle.end).toBe(16);
		expect(Math.abs(toggle.offset)).toBeLessThanOrEqual(1);
		const check = await geometry('HIV', 'checkbox');
		expect(check.start).toBe(16);
		expect(Math.abs(check.offset)).toBeLessThanOrEqual(1);
	});

	test('a tap on the label of a row reaches its control', async ({ page }) => {
		await load(page, '?variant=outline');
		const toggle = settings(page).getByRole('switch', { name: 'Show prices on the agenda' });
		await expect(toggle).toHaveAttribute('aria-checked', 'false');
		await settings(page).getByText('Show prices on the agenda').tap();
		await expect(toggle).toHaveAttribute('aria-checked', 'true');
	});

	test('each section is a group named by its title and described by its help', async ({ page }) => {
		await load(page, '?variant=outline');
		const group = settings(page).getByRole('group', { name: 'Screening tests' });
		await expect(group).toHaveAccessibleDescription('The lab runs every test you pick.');
		await expect(settings(page).getByRole('combobox', { name: /Currency/ })).toBeVisible();
	});

	test('a select with sheet="touch" opens a sheet with a bar and 40px rows', async ({ page }) => {
		await load(page);
		const trigger = page.locator('[data-family="form"]').getByRole('combobox');
		await trigger.tap();
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		await expect(sheet).toHaveAttribute('role', 'dialog');
		await expect(sheet).toHaveAccessibleName('Currency');
		const option = sheet.getByRole('option', { name: 'US dollar' });
		expect(await height(option)).toBe(40);
		await option.tap();
		await expect(sheet).toHaveCount(0);
		await expect(trigger).toHaveText('US dollar');

		await trigger.tap();
		await expect(sheet).toBeVisible();
		await sheet.getByRole('button', { name: 'Done' }).tap();
		await expect(sheet).toHaveCount(0);
		await expect(trigger).toHaveText('US dollar');
	});

	test("a select's own sheet bar replaces the default one, with its footer", async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
		});
		page.on('pageerror', (error) => problems.push(error.message));
		await load(page);
		await page.locator('[data-family="custom-sheet"]').getByRole('combobox').tap();
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		await expect(sheet).toHaveAccessibleName('Currency');
		await expect(sheet.locator('[data-drawer-bar]')).toHaveCount(1);
		await expect(sheet.getByRole('button', { name: 'Done' })).toHaveCount(1);
		await expect(sheet.getByRole('button', { name: 'Close' })).toHaveCount(0);
		await expect(sheet.getByRole('heading', { name: 'Currency' })).toBeVisible();
		// Cancel, the title and Done on one line, read at one instant: the sheet may still slide.
		const centres = await sheet.locator('[data-drawer-bar]').evaluate((bar) =>
			[...bar.querySelectorAll('button, h2')].map((node) => {
				const { top, height } = node.getBoundingClientRect();
				return Math.round(top + height / 2);
			})
		);
		expect(centres).toHaveLength(3);
		expect(new Set(centres).size).toBe(1);
		// The footer stands under the list.
		const footer = sheet.getByTestId('custom-sheet-footer');
		await expect(footer).toBeVisible();
		const below = await footer.evaluate((node) => {
			const list = node.parentElement!.querySelector('[role=listbox]')!;
			return node.getBoundingClientRect().top >= list.getBoundingClientRect().bottom - 0.5;
		});
		expect(below).toBe(true);
		// The focus is in the sheet, not lost with a bar that was swapped out.
		await expect
			.poll(() => sheet.evaluate((node) => node.contains(document.activeElement)))
			.toBe(true);
		expect(problems).toEqual([]);
	});

	test("Cancel puts back the select's value, Done keeps the new one", async ({ page }) => {
		await load(page);
		// Not by its role: the sheet is modal, and hides the rest of the page from it.
		const trigger = page.locator('[data-family="custom-sheet"] [data-select-trigger]');
		const sheet = page.locator('[data-select-sheet]');
		await expect(trigger).toHaveText('Argentine peso');

		await trigger.tap();
		await sheet.getByRole('option', { name: 'Euro' }).tap();
		// `closeOnSelect={false}`: the choice stays open for Cancel or Done.
		await expect(sheet).toBeVisible();
		await expect(trigger).toHaveText('Euro');
		await sheet.getByRole('button', { name: 'Cancel' }).tap();
		await expect(sheet).toHaveCount(0);
		await expect(trigger).toHaveText('Argentine peso');

		await trigger.tap();
		await sheet.getByRole('option', { name: 'US dollar' }).tap();
		await sheet.getByRole('button', { name: 'Done' }).tap();
		await expect(sheet).toHaveCount(0);
		await expect(trigger).toHaveText('US dollar');

		// Cancel goes back to the value the sheet opened with, not to the first one.
		await trigger.tap();
		await sheet.getByRole('option', { name: 'Euro' }).tap();
		await sheet.getByRole('button', { name: 'Cancel' }).tap();
		await expect(trigger).toHaveText('US dollar');
	});

	test('the default sheet bar stays the same: the title and Done', async ({ page }) => {
		await load(page, '?open=select');
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		const bar = sheet.locator('[data-drawer-bar]');
		await expect(bar.locator('> div')).toHaveCount(3);
		await expect(bar.locator('> div').nth(0)).toBeEmpty();
		await expect(bar.locator('> div').nth(1)).toHaveText('Currency');
		await expect(bar.locator('> div').nth(2).getByRole('button')).toHaveText('Done');
	});

	test('a drawer with a bar draws no close button and no footer', async ({ page }) => {
		await load(page, '?open=bar');
		const drawer = page.getByRole('dialog', { name: 'New supplier' });
		await expect(drawer).toBeVisible();
		await expect(drawer.getByRole('button', { name: 'Close' })).toHaveCount(0);
		const [cancel, save] = [
			drawer.getByRole('button', { name: 'Cancel' }),
			drawer.getByRole('button', { name: 'Save' })
		];
		// Cancel, the title and Save on one line at the top. Read in one go: the drawer may still be
		// on its way in, and three reads would see three places.
		const parts = [cancel, drawer.getByRole('heading', { name: 'New supplier' }), save];
		const tops = await drawer.evaluate(
			(_, nodes) =>
				nodes.map((node) => {
					const { top, height } = node!.getBoundingClientRect();
					return top + height / 2;
				}),
			await Promise.all(parts.map((part) => part.elementHandle()))
		);
		expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
		// The bar's look, now drawn from the shared sheet bar, is the drawer's as before.
		const look = await drawer.locator('[data-drawer-bar]').evaluate((bar) => {
			const style = getComputedStyle(bar);
			const [cancel, save] = bar.querySelectorAll('button');
			return {
				columns: style.gridTemplateColumns.split(' ').length,
				paddingLeft: style.paddingLeft,
				cancelWeight: getComputedStyle(cancel).fontWeight,
				saveWeight: getComputedStyle(save).fontWeight,
				cancelPadding: getComputedStyle(cancel).paddingLeft
			};
		});
		expect(look).toEqual({
			columns: 3,
			paddingLeft: '8px',
			cancelWeight: '400',
			saveWeight: '600',
			cancelPadding: '12px'
		});
		await cancel.tap();
		await expect(drawer).toHaveCount(0);
	});

	test('a dialog footer sets its buttons side by side, half and half', async ({ page }) => {
		await load(page, '?open=dialog');
		const dialog = page.getByRole('dialog', { name: 'New supplier' });
		await expect(dialog).toBeVisible();
		// Both in one read: the sheet is still on its way up.
		const boxes = await dialog.evaluate((node) =>
			['Cancel', 'Save supplier'].map((name) => {
				const button = [...node.querySelectorAll('button')].find(
					(item) => item.textContent?.trim() === name
				);
				return button!.getBoundingClientRect().toJSON() as DOMRect;
			})
		);
		expect(Math.round(boxes[0].top)).toBe(Math.round(boxes[1].top));
		expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThanOrEqual(1);
		// The filled Cancel stands as tall as the primary Save.
		expect(boxes[0].height).toBe(boxes[1].height);
	});

	test('the page hydrates without a mismatch', async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (/hydrat|mismatch/i.test(message.text())) problems.push(message.text());
		});
		page.on('pageerror', (error) => problems.push(error.message));
		await load(page);
		expect(problems).toEqual([]);
	});
});
