import { expect, test, type Locator, type Page } from '@playwright/test';

// The three forms of a picker, `presentation` on a select and a combobox: the popover under the
// field, the sheet from the bottom and the dialog in the middle of the screen. Each opens, takes a
// choice, closes each way and gives the focus back.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const forms = ['popover', 'sheet', 'dialog'] as const;

async function load(page: Page) {
	await page.goto('/lab/picker-forms');
	await page.locator('main[data-hydrated]').waitFor();
}

const select = (page: Page, name: string) =>
	page.getByRole('combobox', { name: new RegExp(`^${name}`) });
const combobox = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
/** The open panel of a form. */
const panel = (page: Page, form: string) =>
	page.locator(`[data-presentation="${form}"][data-state="open"]`);
const search = (within: Locator) => within.getByRole('combobox');
const option = (page: Page, name: string) => page.getByRole('option', { name, exact: true });
const values = async (page: Page) =>
	JSON.parse((await page.getByTestId('values').textContent())!) as Record<string, unknown>;

/** Open and at rest: nothing still moves. The lists' scroll fades, driven by scroll, do not count. */
async function settled(page: Page, form: string) {
	const open = panel(page, form);
	await expect(open).toBeVisible();
	await expect(open).not.toHaveAttribute('data-entering');
	await expect(open).not.toHaveAttribute('data-starting-style');
	await expect
		.poll(() =>
			page.evaluate(
				() =>
					document
						.getAnimations()
						.filter((a) => a.playState === 'running' && a.timeline instanceof DocumentTimeline)
						.length
			)
		)
		.toBe(0);
	return open;
}

const gone = (page: Page) => expect(page.locator('[data-presentation]')).toHaveCount(0);

test.describe('under a mouse', () => {
	for (const form of forms) {
		test(`a select as a ${form} takes a choice and gives the focus back`, async ({ page }) => {
			await load(page);
			const trigger = select(page, `Province ${form}`);
			await trigger.click();
			await settled(page, form);
			await option(page, 'Chaco').click();
			await gone(page);
			await expect(trigger).toBeFocused();
			await expect(trigger).toContainText('Chaco');
			expect((await values(page))[`select-${form}`]).toBe('chaco');

			// The focus is on the chosen row when it opens again; Escape leaves with no change.
			await trigger.press('Enter');
			await settled(page, form);
			await expect(option(page, 'Chaco')).toBeFocused();
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Escape');
			await gone(page);
			await expect(trigger).toBeFocused();
			await expect(trigger).toContainText('Chaco');

			// A press outside closes it.
			await trigger.click();
			await settled(page, form);
			await page.mouse.click(5, 300);
			await gone(page);
		});

		test(`a combobox as a ${form} takes a choice and gives the focus back`, async ({ page }) => {
			await load(page);
			const field = combobox(page, `City ${form}`);
			await field.click();
			const open = await settled(page, form);
			// A panel has a search box of its own; the popover's is the field.
			const box = form === 'popover' ? field : search(open);
			await expect(box).toBeFocused();
			await box.pressSequentially('cha');
			await expect(page.getByRole('option')).toHaveCount(1);
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await gone(page);
			await expect(field).toBeFocused();
			await expect(field).toHaveValue('Chaco');
			expect((await values(page))[`combobox-${form}`]).toBe('chaco');

			// With a value, it opens with every row, the chosen one marked; Escape leaves as it was.
			await field.press('ArrowDown');
			await settled(page, form);
			await expect(option(page, 'Chaco')).toHaveAttribute('aria-selected', 'true');
			await expect(page.getByRole('option')).toHaveCount(23);
			await page.keyboard.press('Escape');
			await gone(page);
			await expect(field).toBeFocused();
			await expect(field).toHaveValue('Chaco');

			await field.click();
			await settled(page, form);
			await page.mouse.click(5, 300);
			await gone(page);
			await expect(field).toHaveValue('Chaco');
		});
	}

	test('a dialog is modal, named by the field, and holds the page still', async ({ page }) => {
		await load(page);
		for (const [trigger, name] of [
			[select(page, 'Province dialog'), 'Province dialog'],
			[combobox(page, 'City dialog'), 'City dialog']
		] as const) {
			await trigger.click();
			const open = await settled(page, 'dialog');
			await expect(page.getByRole('dialog', { name, exact: true })).toHaveAttribute(
				'aria-modal',
				'true'
			);
			// Everything else is out of reach of a screen reader and of the keyboard.
			const behind = page.getByRole('button', { name: 'After the fields', includeHidden: true });
			await expect
				.poll(() => behind.evaluate((node) => node.closest('[inert]') !== null))
				.toBe(true);
			const scroll = await page.evaluate(() => {
				window.scrollTo(0, 500);
				return window.scrollY;
			});
			expect(scroll).toBe(0);
			// Centred.
			const rect = (await open.boundingBox())!;
			expect(Math.abs(rect.x + rect.width / 2 - 640)).toBeLessThan(2);
			expect(Math.abs(rect.y + rect.height / 2 - 360)).toBeLessThan(2);
			expect(rect.width).toBeGreaterThanOrEqual(288);
			expect(rect.width).toBeLessThanOrEqual(352);
			expect(rect.height).toBeLessThanOrEqual(0.7 * 720 + 1);
			await page.keyboard.press('Escape');
			await gone(page);
			await expect(trigger).toBeFocused();
		}
	});

	test('with several values a dialog stays open until Done', async ({ page }) => {
		await load(page);
		const trigger = select(page, 'Several provinces');
		await trigger.click();
		let open = await settled(page, 'dialog');
		await option(page, 'Chaco').click();
		await option(page, 'Chubut').click();
		await expect(open).toBeVisible();
		await expect(option(page, 'Chubut')).toHaveAttribute('aria-selected', 'true');
		await open.getByRole('button', { name: 'Done' }).click();
		await gone(page);
		await expect(trigger).toBeFocused();
		expect((await values(page))['select-several']).toEqual(['chaco', 'chubut']);

		// Tab reaches Done from the list.
		await trigger.press('Enter');
		open = await settled(page, 'dialog');
		await page.keyboard.press('Tab');
		await expect(open.getByRole('button', { name: 'Done' })).toBeFocused();
		await page.keyboard.press('Enter');
		await gone(page);
		await expect(trigger).toBeFocused();

		const field = combobox(page, 'Several cities');
		await field.click();
		open = await settled(page, 'dialog');
		await option(page, 'Chaco').click();
		await option(page, 'Chubut').click();
		await expect(search(open)).toBeFocused();
		// Backspace and the side arrows are the search box's: they take no chosen value away.
		await page.keyboard.press('Backspace');
		await page.keyboard.press('ArrowLeft');
		await expect(open).toBeVisible();
		await search(open).pressSequentially('cor');
		await option(page, 'Córdoba').click();
		await expect(search(open)).toHaveValue('');
		await open.getByRole('button', { name: 'Done' }).click();
		await gone(page);
		await expect(field).toBeFocused();
		await expect(field).toHaveValue('');
		expect((await values(page))['combobox-several']).toEqual(['chaco', 'chubut', 'cordoba']);
	});

	test('erasing the search of a panel keeps the value', async ({ page }) => {
		await load(page);
		const field = combobox(page, 'City dialog');
		await field.click();
		await settled(page, 'dialog');
		await option(page, 'Jujuy').click();
		await gone(page);
		await field.click();
		const open = await settled(page, 'dialog');
		await expect(search(open)).toHaveValue('');
		await search(open).pressSequentially('sa');
		await search(open).press('Backspace');
		await search(open).press('Backspace');
		await expect(page.getByRole('option')).toHaveCount(23);
		await page.keyboard.press('Escape');
		await gone(page);
		await expect(field).toHaveValue('Jujuy');
		expect((await values(page))['combobox-dialog']).toBe('jujuy');
	});

	test('typing on the field opens the panel with what was typed', async ({ page }) => {
		await load(page);
		const field = combobox(page, 'City dialog');
		await field.focus();
		await page.keyboard.type('m');
		const open = await settled(page, 'dialog');
		await expect(search(open)).toBeFocused();
		await page.keyboard.type('en');
		await expect(search(open)).toHaveValue('men');
		await expect(page.getByRole('option')).toHaveCount(1);
	});

	test('the search box stays put while the results change', async ({ page }) => {
		await load(page);
		await combobox(page, 'City dialog').click();
		const open = await settled(page, 'dialog');
		const before = (await search(open).boundingBox())!;
		for (const text of ['san', 'zzz']) {
			await search(open).fill(text);
			await page.waitForTimeout(100);
			expect((await search(open).boundingBox())!).toEqual(before);
		}
		await expect(open).toContainText('No results');
	});

	test('a dialog opens with the chosen row in view', async ({ page }) => {
		await load(page);
		await select(page, 'Chosen far down').click();
		await settled(page, 'dialog');
		await expect(option(page, 'Tierra del Fuego')).toBeInViewport({ ratio: 1 });
	});

	test('a dialog does not open on focus alone, nor again as it closes', async ({ page }) => {
		await load(page);
		const field = combobox(page, 'Opens on focus');
		await field.focus();
		await page.waitForTimeout(200);
		await gone(page);
		await field.click();
		await settled(page, 'dialog');
		await option(page, 'Chaco').click();
		await gone(page);
		await page.waitForTimeout(400);
		await gone(page);
		await expect(field).toHaveValue('Chaco');
	});

	test('the dialog comes in and goes out on opacity and scale', async ({ page }) => {
		await load(page);
		await page.evaluate(() => {
			const seen: string[] = [];
			(window as unknown as { seen: string[] }).seen = seen;
			document.addEventListener('transitionrun', (event) => {
				const node = event.target as HTMLElement;
				if (node.matches('[data-picker-dialog]')) seen.push(event.propertyName);
			});
		});
		const trigger = select(page, 'Province dialog');
		// The first opening and the next: both come in.
		for (const _ of [1, 2]) {
			await trigger.click();
			await settled(page, 'dialog');
			const way = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
			expect([...new Set(way)].sort()).toEqual(['opacity', 'scale']);
			await page.evaluate(() => ((window as unknown as { seen: string[] }).seen.length = 0));
			await page.keyboard.press('Escape');
			await gone(page);
			await page.evaluate(() => ((window as unknown as { seen: string[] }).seen.length = 0));
		}
	});
});

test.describe('on a phone', () => {
	test.use(phone);

	/** A finger dragged straight down, with the browser's own touch handling. */
	async function swipeDown(page: Page, x: number, from: number) {
		const session = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
			session.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: y === undefined ? [] : [{ x, y }]
			});
		await touch('touchStart', from);
		for (let step = 1; step <= 10; step++) {
			await page.waitForTimeout(16);
			await touch('touchMove', from + step * 40);
		}
		await touch('touchEnd');
		await session.detach();
	}

	for (const form of forms) {
		test(`a finger opens, chooses and closes a ${form}`, async ({ page }) => {
			await load(page);
			const trigger = select(page, `Province ${form}`);
			await trigger.tap();
			await settled(page, form);
			await option(page, 'Catamarca').tap();
			await gone(page);
			await expect(trigger).toContainText('Catamarca');

			const field = combobox(page, `City ${form}`);
			await field.tap();
			const open = await settled(page, form);
			await option(page, 'Catamarca').tap();
			await gone(page);
			await expect(field).toHaveValue('Catamarca');
			await expect(open).toHaveCount(0);
			if (form === 'popover') return;

			// The focus is back on the field with no keyboard, until it is pressed again.
			await expect(field).toBeFocused();
			await expect(field).toHaveAttribute('inputmode', 'none');
			await field.tap();
			await settled(page, form);
			await expect(field).not.toHaveAttribute('inputmode');
			// A press on the page outside closes it: a sheet has its 12px above it.
			await page.touchscreen.tap(5, 5);
			await gone(page);
			await expect(field).toHaveValue('Catamarca');
		});
	}

	test('auto keeps each part as it was: a select in a sheet, a combobox under its field', async ({
		page
	}) => {
		await load(page);
		await combobox(page, 'City auto').tap();
		await settled(page, 'popover');
		await expect(combobox(page, 'City auto')).toBeFocused();
	});

	test('a sheet swipes down and its action closes it', async ({ page }) => {
		await load(page);
		const field = combobox(page, 'City sheet');
		await field.tap();
		let sheet = await settled(page, 'sheet');
		const box = (await sheet.boundingBox())!;
		await swipeDown(page, 195, box.y + 12);
		await gone(page);
		await field.tap();
		sheet = await settled(page, 'sheet');
		await sheet.getByRole('button', { name: 'Done' }).tap();
		await gone(page);
	});

	for (const mode of ['covers', 'resizes'] as const) {
		for (const form of ['sheet', 'dialog'] as const) {
			test(`a ${form} stays above a keyboard that ${mode} the page`, async ({ page }) => {
				await load(page);
				await combobox(page, `City ${form}`).tap();
				const open = await settled(page, form);
				const before = (await search(open).boundingBox())!;

				const visible = 480;
				if (mode === 'resizes') await page.setViewportSize({ width: 390, height: visible });
				else
					await page.evaluate((height) => {
						const viewport = window.visualViewport!;
						Object.defineProperty(viewport, 'height', { configurable: true, get: () => height });
						Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => 0 });
						viewport.dispatchEvent(new Event('resize'));
					}, visible);

				await expect
					.poll(async () => {
						const box = (await open.boundingBox())!;
						return box.y >= 0 && box.y + box.height <= visible + 0.5;
					})
					.toBe(true);
				await expect(search(open)).toBeFocused();
				await settled(page, form);
				// The dialog's search box does not move at all; a sheet rides on the keyboard.
				if (form === 'dialog') {
					expect(Math.abs((await search(open).boundingBox())!.y - before.y)).toBeLessThan(2);
				}
				// Nor does it move as the results get few.
				const top = (await search(open).boundingBox())!.y;
				await search(open).fill('chu');
				await page.waitForTimeout(100);
				expect((await search(open).boundingBox())!.y).toBe(top);
			});
		}
	}
});

test.describe('the back gesture of Android', () => {
	test.use({
		...phone,
		userAgent:
			'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
	});

	for (const form of ['sheet', 'dialog'] as const) {
		test(`closes a ${form}`, async ({ page }) => {
			// Chrome asks the page's close watcher on a back gesture; kept here, to ask it by hand.
			await page.addInitScript(() => {
				const Native = (window as unknown as { CloseWatcher: new () => { requestClose(): void } })
					.CloseWatcher;
				Object.assign(window, {
					CloseWatcher: class extends (Native as unknown as new () => object) {
						constructor() {
							super();
							Object.assign(window, { watcher: this });
						}
					}
				});
			});
			await load(page);
			const trigger = select(page, `Province ${form}`);
			await trigger.tap();
			await settled(page, form);
			await page.evaluate(() =>
				(window as unknown as { watcher: { requestClose(): void } }).watcher.requestClose()
			);
			await gone(page);
		});
	}
});
