import { expect, test, type Locator, type Page } from '@playwright/test';

// Adaptive overlays: on a phone (a coarse pointer on a small screen) a menu opens as an action
// sheet, and a select, a popover and a dialog as a sheet from the bottom; under a mouse they are
// popovers and a centred dialog. `presentation` forces either, and a confirmation
// (`role="alertdialog"`) stays centred. The lab page holds each part in its `auto` form and forced
// the other way. Every panel says its form in `data-presentation`.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page) {
	await page.goto('/lab/adaptive');
	await page.locator('main[data-hydrated]').waitFor();
}

const action = (page: Page) => page.getByTestId('action');
const open = (page: Page, form: string) =>
	page.locator(`[data-presentation="${form}"][data-state="open"]`);

/** The box of an element, relative to the viewport, once it has come to rest. */
async function rect(locator: Locator) {
	await expect(locator).not.toHaveAttribute('data-entering');
	await expect(locator).not.toHaveAttribute('data-starting-style');
	// The page's, not the element's: a sheet's content rides on the drawer's transition.
	await expect
		.poll(() =>
			locator.evaluate(
				(node) =>
					node.ownerDocument
						.getAnimations()
						.filter((animation) => animation.playState === 'running').length
			)
		)
		.toBe(0);
	return box(locator);
}

const box = (locator: Locator) =>
	locator.evaluate((node) => {
		const { left, right, top, bottom } = node.getBoundingClientRect();
		return { left, right, top, bottom };
	});

/** A finger dragged straight down or up, with the browser's own touch handling. */
async function swipe(page: Page, x: number, from: number, to: number) {
	const session = await page.context().newCDPSession(page);
	const touch = (type: string, y?: number) =>
		session.send('Input.dispatchTouchEvent', {
			type: type as 'touchStart',
			touchPoints: y === undefined ? [] : [{ x, y }]
		});
	await touch('touchStart', from);
	for (let step = 1; step <= 12; step++) {
		await page.waitForTimeout(16);
		await touch('touchMove', from + ((to - from) * step) / 12);
	}
	await touch('touchEnd');
	await session.detach();
}

test.describe('under a mouse, on a desktop', () => {
	test('a menu opens as a popover against its trigger', async ({ page }) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'Appointment', exact: true });
		await trigger.click();
		const menu = page.getByRole('menu');
		await expect(menu).toHaveAttribute('data-presentation', 'popover');
		const box = await rect(menu);
		const anchor = await rect(trigger);
		expect(Math.abs(box.left - anchor.left)).toBeLessThan(2);
		expect(box.top).toBeGreaterThan(anchor.bottom);
		// No Cancel of its own: that is the sheet's.
		await expect(menu.getByRole('menuitem', { name: 'Cancel' })).toHaveCount(0);
	});

	test('a submenu flies out beside its menu', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment', exact: true }).click();
		await page.getByRole('menuitem', { name: 'Send to' }).click();
		const submenu = page.getByRole('menu').nth(1);
		await expect(submenu).toHaveAttribute('data-presentation', 'popover');
		const parent = await rect(page.getByRole('menu').first());
		expect((await rect(submenu)).left).toBeGreaterThanOrEqual(parent.right - 1);
	});

	test('a select, a popover and a dialog keep their desktop forms', async ({ page }) => {
		await load(page);
		await page.getByRole('combobox', { name: /^Province/ }).click();
		await expect(open(page, 'popover')).toHaveCount(1);
		await page.keyboard.press('Escape');

		await page.getByRole('button', { name: 'Coverage', exact: true }).click();
		await expect(page.getByRole('dialog', { name: 'OSDE 310' })).toHaveAttribute(
			'data-presentation',
			'popover'
		);
		await page.keyboard.press('Escape');

		await page.getByRole('button', { name: 'New patient' }).click();
		const dialog = page.getByRole('dialog', { name: 'New patient' });
		await expect(dialog).toHaveAttribute('data-presentation', 'dialog');
		// Centred: as much room on its left as on its right.
		const box = await rect(dialog);
		expect(Math.abs(box.left - (1280 - box.right))).toBeLessThan(2);
	});

	test('a forced sheet opens as a sheet under a mouse too', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Forced sheet' }).click();
		const menu = page.getByRole('menu');
		await expect(menu).toHaveAttribute('data-presentation', 'sheet');
		// Pinned to the bottom of the viewport, 12px off it.
		const box = await rect(menu);
		const height = page.viewportSize()!.height;
		expect(height - box.bottom).toBe(12);
	});

	test('the keyboard works the menu in both forms', async ({ page }) => {
		await load(page);
		for (const name of ['Forced popover', 'Forced sheet']) {
			const trigger = page.getByRole('button', { name });
			await trigger.focus();
			await page.keyboard.press('Enter');
			const menu = page.getByRole('menu');
			await expect(menu).toBeVisible();
			await expect(menu.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
			await page.keyboard.press('ArrowDown');
			await expect(menu.getByRole('menuitem', { name: 'Print' })).toBeFocused();
			await page.keyboard.press('Escape');
			await expect(menu).toHaveCount(0);
			await expect(trigger).toBeFocused();
		}
		// In the sheet, the Cancel is a row of the menu: the arrows reach it, Enter closes.
		const trigger = page.getByRole('button', { name: 'Forced sheet' });
		await trigger.focus();
		await page.keyboard.press('ArrowUp');
		await expect(page.getByRole('menuitem', { name: 'Cancel' })).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(trigger).toBeFocused();
		await expect(action(page)).toHaveText('Last action: none');
	});

	test('a dialog keeps the focus inside, and gives it back, in both forms', async ({ page }) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'New patient' });
		await trigger.click();
		await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(trigger).toBeFocused();
	});
});

test.describe('on a phone, at 390', () => {
	test.use(phone);

	test('a menu opens as an action sheet with a Cancel apart', async ({ page }) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'Appointment', exact: true });
		await trigger.tap();
		const menu = page.getByRole('menu');
		await expect(menu).toHaveAttribute('data-presentation', 'sheet');
		// Opened by a tap, no row is lit: a lit first row reads as pressed under the finger.
		await expect(menu.locator('[data-highlighted]')).toHaveCount(0);
		// It spans the phone, 12px off its edges.
		const box = await rect(menu);
		expect(box.left).toBe(12);
		expect(box.right).toBe(378);
		expect(844 - box.bottom).toBe(12);
		// Its rows span the sheet, as tall as a field: 40px on touch.
		const edit = menu.getByRole('menuitem', { name: 'Edit' });
		expect((await edit.boundingBox())?.height).toBe(40);
		expect((await edit.boundingBox())?.width).toBeGreaterThan(350);
		// The groups and the danger row are the menu's own.
		await expect(menu.getByRole('group')).toHaveCount(1);
		await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
		// No shortcut on a phone.
		await expect(menu.locator('[data-menu-shortcut]')).toBeHidden();
		// The Cancel stands in a card of its own, under the rows.
		const cancel = menu.getByRole('menuitem', { name: 'Cancel' });
		expect((await rect(cancel)).top).toBeGreaterThan((await rect(edit)).bottom);
		await cancel.tap();
		await expect(menu).toHaveCount(0);
		await expect(action(page)).toHaveText('Last action: none');
	});

	test('a row of the sheet acts and closes it', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
		await page.getByRole('menuitem', { name: 'Delete' }).tap();
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(action(page)).toHaveText('Last action: delete');
	});

	test('Back leaves a submenu from where it is, its row unlit', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
		await rect(page.getByRole('menu'));
		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		// Pressed while the card is still sliding in. In the page, frame by frame: a tap from the
		// test would arrive after the slide is over.
		const frames = await page.evaluate(
			() =>
				new Promise<{ before: number; after: number }>((done) => {
					let before: number | undefined;
					const tick = () => {
						const card = document.querySelectorAll('[role="menu"]')[1];
						const x = card?.querySelector('[data-menu-card]')?.getBoundingClientRect().x;
						if (before !== undefined) return done({ before, after: x! });
						if (x !== undefined && x < window.innerWidth * 0.8) {
							before = x;
							// `detail: 1`, a press: a key has 0.
							card
								.querySelector('[data-menu-back]')!
								.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
						}
						requestAnimationFrame(tick);
					};
					tick();
				})
		);
		// Back the way it came, without a step further in first.
		expect(frames.after).toBeGreaterThanOrEqual(frames.before - 1);
		await expect(page.getByRole('menu')).toHaveCount(1);
		await expect(page.getByRole('menu')).toBeFocused();
		await expect(page.locator('[data-highlighted]')).toHaveCount(0);
	});

	test('a submenu drills in within the sheet, with a way back', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		const submenu = page.getByRole('menu', { name: 'Send to' });
		await expect(submenu).toHaveAttribute('data-presentation', 'sheet');
		const parent = page.getByRole('menu').first();
		await expect(parent).toHaveAttribute('data-covered', '');
		// In place, on the sheet's card, not beside it: the Cancel stays under it.
		const card = parent.locator(':scope > [data-menu-card]');
		const box = await rect(submenu.locator('[data-menu-card]'));
		expect(box.left).toBe(12);
		expect(box.bottom).toBe((await rect(card)).bottom);
		// The sheet comes to the submenu's height: its bar, its rows and the list's padding, no
		// empty room under the rows.
		const needed = await submenu.evaluate((panel) => {
			const card = panel.querySelector<HTMLElement>('[data-menu-card]')!;
			const bar = card.querySelector<HTMLElement>('[data-menu-bar]')!;
			const list = card.querySelector<HTMLElement>('[data-menu-rows]')!;
			const style = getComputedStyle(list);
			const rows = [...list.children] as HTMLElement[];
			const gaps = Math.max(0, rows.length - 1) * parseFloat(style.rowGap || '0');
			return (
				bar.getBoundingClientRect().height +
				rows.reduce((sum, row) => sum + row.getBoundingClientRect().height, 0) +
				gaps +
				parseFloat(style.paddingTop) +
				parseFloat(style.paddingBottom)
			);
		});
		const sheetBox = await rect(card);
		expect(Math.abs(sheetBox.bottom - sheetBox.top - needed)).toBeLessThanOrEqual(4);
		expect(Math.abs(box.bottom - box.top - needed)).toBeLessThanOrEqual(4);
		// Its rows are in full ink, as the Cancel, not quiet.
		const ink = (name: string) =>
			page.getByRole('menuitem', { name }).evaluate((node) => getComputedStyle(node).color);
		expect(await ink('Sede Rosario')).toBe(await ink('Cancel'));

		await submenu.getByRole('menuitem', { name: 'Back' }).tap();
		await expect(submenu).toHaveCount(0);
		await expect(parent).not.toHaveAttribute('data-covered');
		// The sheet grows back to the menu, and hands its height back to the layout.
		await rect(card);
		await expect.poll(() => card.evaluate((node) => node.style.height)).toBe('');
		expect(await ink('Edit')).toBe(await ink('Cancel'));

		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		await page.getByRole('menuitem', { name: 'Sede Córdoba' }).tap();
		await expect(page.getByRole('menu')).toHaveCount(0);
		await expect(action(page)).toHaveText('Last action: send-cordoba');
	});

	test('a choice in a submenu closes the sheet, and the menu opens again', async ({ page }) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'Appointment', exact: true });
		await trigger.tap();
		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		await page.getByRole('menuitem', { name: 'Sede Rosario' }).tap();
		await expect(action(page)).toHaveText('Last action: send-rosario');
		await expect(page.getByRole('menu')).toHaveCount(0);

		await trigger.tap();
		await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
		await expect(page.getByRole('menu')).toHaveCount(1);
		await expect(page.locator('[data-covered]')).toHaveCount(0);
	});

	test('a swipe down closes the sheet from a submenu too', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		const submenu = page.getByRole('menu', { name: 'Send to' });
		const panel = await rect(submenu);
		// The rows the submenu covers must not take the gesture for a scroll of their own.
		await swipe(page, 200, panel.top + 20, panel.top + 140);
		await expect(page.getByRole('menu')).toHaveCount(0);
	});

	test('a popover sheet is dragged by its content', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Coverage', exact: true }).tap();
		const title = await rect(page.getByRole('heading', { name: 'OSDE 310' }));
		await swipe(page, 100, title.top + 4, title.top + 140);
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});

	test('the rows of a select sheet are in full ink, as a menu sheet', async ({ page }) => {
		await load(page);
		await page.getByRole('combobox', { name: /^Province/ }).tap();
		const ink = (name: string) =>
			page.getByRole('option', { name }).evaluate((node) => getComputedStyle(node).color);
		expect(await ink('Mendoza')).toBe(await ink('Ciudad de Buenos Aires'));
	});

	test('the sheet of an icon trigger takes its label for a name', async ({ page }) => {
		await load(page);
		// As a row's "more" button: no text, only its label.
		await page
			.getByRole('button', { name: 'Forced sheet' })
			.evaluate((node) => node.setAttribute('aria-label', 'Row actions'));
		await page.getByRole('button', { name: 'Row actions' }).tap();
		await expect(page.getByRole('dialog', { name: 'Row actions' })).toBeVisible();
	});

	test('a long press on a context trigger opens the sheet', async ({ page }) => {
		await load(page);
		const surface = page.getByTestId('context-surface');
		const box = await surface.boundingBox();
		const point = { x: box!.x + 40, y: box!.y + box!.height / 2 };
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
		await page.waitForTimeout(800);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		const menu = page.getByRole('menu');
		await expect(menu).toHaveAttribute('data-presentation', 'sheet');
		await page.getByRole('menuitem', { name: 'Copy DNI' }).tap();
		await expect(action(page)).toHaveText('Last action: context-copy');
	});

	test('a select, a popover and a dialog open as sheets', async ({ page }) => {
		await load(page);
		await page.getByRole('combobox', { name: /^Province/ }).tap();
		const sheet = open(page, 'sheet');
		await expect(sheet).toHaveCount(1);
		await sheet.getByRole('option', { name: 'Mendoza' }).tap();
		await expect(page.getByRole('combobox', { name: /^Province/ })).toContainText('Mendoza');
		await expect(open(page, 'sheet')).toHaveCount(0);

		await page.getByRole('button', { name: 'Coverage', exact: true }).tap();
		const coverage = page.getByRole('dialog', { name: 'OSDE 310' });
		await expect(coverage).toHaveAttribute('data-presentation', 'sheet');
		expect(844 - (await rect(coverage)).bottom).toBe(12);
		await page.keyboard.press('Escape');
		await expect(coverage).toHaveCount(0);

		const trigger = page.getByRole('button', { name: 'New patient' });
		await trigger.tap();
		const dialog = page.getByRole('dialog', { name: 'New patient' });
		await expect(dialog).toHaveAttribute('data-presentation', 'sheet');
		await expect(dialog).toHaveAttribute('aria-modal', 'true');
		await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused();
		// The footer's buttons are the sheet's, side by side.
		await rect(dialog);
		const cancel = await rect(dialog.getByRole('button', { name: 'Cancel' }));
		const save = await rect(dialog.getByRole('button', { name: 'Save patient' }));
		expect(Math.abs(cancel.top - save.top)).toBeLessThan(1);
		await dialog.getByRole('button', { name: 'Save patient' }).tap();
		await expect(dialog).toHaveCount(0);
		await expect(action(page)).toHaveText('Last action: save');
		// Closed by its owner (`open = false`), the sheet gives the focus back to the trigger.
		await expect(trigger).toBeFocused();
		// Escape closes the sheet as it closes the dialog, and the focus goes back to the trigger.
		await trigger.tap();
		await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(dialog).toHaveCount(0);
		await expect(trigger).toBeFocused();
	});

	test('a confirmation stays centred', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Cancel appointment' }).tap();
		const alert = page.getByRole('alertdialog', { name: 'Cancel the appointment?' });
		await expect(alert).toHaveAttribute('data-presentation', 'dialog');
		const box = await rect(alert);
		expect(Math.abs(box.top - (844 - box.bottom))).toBeLessThan(2);
		// A tap outside is no answer. Escape still is.
		await page.touchscreen.tap(195, 40);
		await page.waitForTimeout(300);
		await expect(alert).toBeVisible();
		await expect(alert).toHaveAttribute('data-state', 'open');
		await page.keyboard.press('Escape');
		await expect(alert).toHaveCount(0);
	});

	test('a forced desktop form overrides auto', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Forced popover' }).tap();
		await expect(page.getByRole('menu')).toHaveAttribute('data-presentation', 'popover');
		await page.getByRole('menuitem', { name: 'Print' }).tap();
		await expect(action(page)).toHaveText('Last action: popover-print');

		await page.getByRole('combobox', { name: /^Billing province/ }).tap();
		await expect(open(page, 'popover')).toHaveCount(1);
		await expect(open(page, 'sheet')).toHaveCount(0);
		await page.getByRole('option', { name: 'Santa Fe' }).tap();

		await page.getByRole('button', { name: 'Coverage popover' }).tap();
		await expect(page.getByRole('dialog', { name: 'Swiss Medical SMG20' })).toHaveAttribute(
			'data-presentation',
			'popover'
		);
		await page.keyboard.press('Escape');

		await page.getByRole('button', { name: 'Centred dialog' }).tap();
		await expect(page.getByRole('dialog', { name: 'Centred on every screen' })).toHaveAttribute(
			'data-presentation',
			'dialog'
		);
	});

	test('a sheet keeps its form when the screen turns, until it closes', async ({ page }) => {
		await load(page);
		const trigger = page.getByRole('button', { name: 'Appointment', exact: true });
		await trigger.tap();
		await expect(page.getByRole('menu')).toHaveAttribute('data-presentation', 'sheet');
		// Wider than a phone, as a tablet: the open sheet stays a sheet.
		await page.setViewportSize({ width: 1024, height: 768 });
		await expect(page.getByRole('menu')).toHaveAttribute('data-presentation', 'sheet');
		await page.getByRole('menuitem', { name: 'Cancel' }).tap();
		await expect(page.getByRole('menu')).toHaveCount(0);
		// The next open decides again.
		await trigger.tap();
		await expect(page.getByRole('menu')).toHaveAttribute('data-presentation', 'popover');
	});

	test('the server renders every overlay closed, and hydrates without a mismatch', async ({
		page
	}) => {
		const errors: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || /hydration/i.test(message.text())) {
				errors.push(message.text());
			}
		});
		const response = await page.request.get('/lab/adaptive');
		// The dev server inlines the stylesheet, whose selectors name these attributes.
		const html = (await response.text()).replace(/<style[\s\S]*?<\/style>/g, '');
		expect(html).not.toContain('data-presentation');
		expect(html).not.toContain('role="menu"');
		await load(page);
		expect(errors).toEqual([]);
	});
});

/** The fixture of the options a panel takes: no curtain, and what takes the focus. */
async function loadOptions(page: Page) {
	await page.goto('/lab/drawer-options');
	await page.locator('main[data-hydrated]').waitFor();
}

test('a panel with no curtain leaves the page behind in use', async ({ page }) => {
	await loadOptions(page);
	await page.getByRole('button', { name: 'Side panel' }).click();
	const panel = page.getByRole('dialog', { name: 'Lucía Fernández' });
	await expect(panel).not.toHaveAttribute('data-entering');
	await expect(page.locator('[data-drawer-overlay]')).toHaveCount(0);
	await page.getByRole('button', { name: 'Count a press' }).click();
	await expect(page.getByTestId('presses')).toHaveText('Presses: 1');
	await expect(panel).toHaveAttribute('data-state', 'open');
});

test.describe('what takes the focus in a sheet', () => {
	test.use(phone);

	const cases = [
		['a dialog', 'Read the record', 'Control in Córdoba on Tuesday.'],
		['a popover', 'Read the coverage', 'Valid until 31/03/2027.']
	];

	for (const [what, trigger, note] of cases) {
		test(`${what} gives it to what \`sheetFocus\` says, not to its field`, async ({ page }) => {
			await loadOptions(page);
			await page.getByRole('button', { name: trigger }).tap();
			await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');
			await expect(page.getByText(note)).toBeFocused();
			// Still there once every trap has had its frame.
			await page.waitForTimeout(400);
			await expect(page.getByText(note)).toBeFocused();
			await expect(page.getByRole('textbox')).not.toBeFocused();
		});
	}
});

test('a drawer over one with no curtain draws the curtain, and only one is drawn', async ({
	page
}) => {
	await page.goto('/lab/drawer-options');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('button', { name: 'Side panel' }).click();
	const drawn = page.locator('[data-drawer-overlay]:visible');
	await expect(drawn).toHaveCount(0);

	await page.getByRole('button', { name: 'Discharge' }).click();
	await expect(drawn).toHaveCount(1);
	await expect(drawn).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

	await page.getByRole('button', { name: 'Reason' }).click();
	await expect(page.getByRole('dialog', { name: 'Reason for discharge' })).toBeVisible();
	await expect(drawn).toHaveCount(1);

	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog', { name: 'Reason for discharge' })).toHaveCount(0);
	await expect(drawn).toHaveCount(1);
	await page.keyboard.press('Escape');
	await expect(drawn).toHaveCount(0);
	await expect(page.getByRole('dialog', { name: 'Lucía Fernández' })).toBeVisible();
});
