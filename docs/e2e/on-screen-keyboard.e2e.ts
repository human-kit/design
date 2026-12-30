import { expect, test, type Locator, type Page } from '@playwright/test';

// A phone's on-screen keyboard covers the bottom of the screen. An overlay that holds a focused
// text field must end above it: its bottom edge and corners in view, its list scrolling in the
// height that is left. A browser shows the keyboard one of two ways, and both are simulated:
//
// - It shrinks the visual viewport only, as iOS Safari does, and Chrome on Android without
//   `interactive-widget=resizes-content`: the page keeps its height and the keyboard covers its
//   bottom. Playwright raises no keyboard, so `window.visualViewport` is stubbed to the height left.
// - It resizes the page itself, as Chrome on Android does with `resizes-content`: the viewport
//   is set to the height left.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
test.use(phone);

/** The height left above the keyboard on a 390x844 phone. */
const VISIBLE = 430;

type Mode = 'covers' | 'resizes';

async function load(page: Page) {
	await page.goto('/lab/keyboard');
	await page.locator('main[data-hydrated]').waitFor();
}

/** Raises the simulated keyboard, the way the mode says. */
async function raiseKeyboard(page: Page, mode: Mode) {
	if (mode === 'resizes') {
		await page.setViewportSize({ width: 390, height: VISIBLE });
		return;
	}
	await page.evaluate((visible) => {
		const viewport = window.visualViewport!;
		Object.defineProperty(viewport, 'height', { configurable: true, get: () => visible });
		Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => 0 });
		viewport.dispatchEvent(new Event('resize'));
	}, VISIBLE);
}

/** Whether a box sits whole inside the part of the page above the keyboard. */
async function expectAboveKeyboard(panel: Locator) {
	await expect
		.poll(async () => {
			const box = (await panel.boundingBox())!;
			return { top: box.y >= 0, bottom: Math.round(box.y + box.height) <= VISIBLE };
		})
		.toEqual({ top: true, bottom: true });
}

/** Whether the element scrolls: what it holds is taller than it, and it lets it scroll. */
async function expectScrollable(list: Locator) {
	const scrolls = await list.evaluate((element) => {
		const { overflowY } = getComputedStyle(element);
		return element.scrollHeight > element.clientHeight + 1 && /auto|scroll/.test(overflowY);
	});
	expect(scrolls).toBe(true);
}

for (const mode of ['covers', 'resizes'] as const) {
	test.describe(`the keyboard ${mode} the page`, () => {
		test('the command palette ends above it and its list scrolls', async ({ page }) => {
			await load(page);
			await page.getByRole('button', { name: 'Find a record' }).click();
			const panel = page.getByRole('dialog', { name: 'Command palette' });
			const input = panel.getByRole('searchbox');
			await expect(input).toBeFocused();
			await raiseKeyboard(page, mode);

			await expectAboveKeyboard(panel);
			await expect(input).toBeInViewport();
			await expectScrollable(panel.getByRole('listbox'));
		});

		test('a dialog with a form ends above it and its body scrolls', async ({ page }) => {
			await load(page);
			await page.getByRole('button', { name: 'New supplier' }).click();
			const dialog = page.getByRole('dialog', { name: 'New supplier' });
			await expect(dialog).not.toHaveAttribute('data-entering');
			const field = dialog.getByRole('textbox', { name: 'Legal name' });
			await field.focus();
			await raiseKeyboard(page, mode);

			await expectAboveKeyboard(dialog);
			await expect(field).toBeInViewport();
			await expect(dialog.getByRole('button', { name: 'Save supplier' })).toBeInViewport();
			await expectScrollable(dialog.locator('.overflow-y-auto').first());
		});

		// The footer's button is what the form is for: in view whole, with nothing to scroll first.
		for (const [dialog, textbox, button] of [
			['New supplier', 'Address', 'Save supplier'],
			['Rename the record', 'Record name', 'Save name']
		]) {
			test(`${dialog}: the footer and the field typed in stay whole above it`, async ({ page }) => {
				await load(page);
				await page.getByRole('button', { name: dialog }).click();
				const sheet = page.getByRole('dialog', { name: dialog });
				await expect(sheet).not.toHaveAttribute('data-starting-style');
				const field = sheet.getByRole('textbox', { name: textbox });
				// Focused before the keyboard is up, as a tap does: it comes up over the field.
				await field.evaluate((input) => input.focus({ preventScroll: true }));
				await raiseKeyboard(page, mode);

				for (const part of [sheet.getByRole('button', { name: button }), field]) {
					await expectAboveKeyboard(part);
					await expect(part).toBeInViewport({ ratio: 1 });
				}
			});
		}

		test('a bottom sheet rides up above it and its body scrolls', async ({ page }) => {
			await load(page);
			await page.getByRole('button', { name: 'Assign a patient' }).click();
			const sheet = page.getByRole('dialog', { name: 'Assign a patient' });
			await expect(sheet).not.toHaveAttribute('data-starting-style');
			const field = sheet.getByRole('textbox', { name: 'Patient' });
			await field.focus();
			await raiseKeyboard(page, mode);

			await expectAboveKeyboard(sheet);
			await expect(field).toBeInViewport();
			await expectScrollable(sheet.getByTestId('patients').locator('..'));
		});
	});
}

// A floating panel is placed by the positioning, which measures the room against the visual
// viewport: under a field low on the page, it turns up above it rather than under the keyboard.
test('a bottom sheet slides up over a keyboard that covers the page', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Assign a patient' }).click();
	const sheet = page.locator('[data-drawer-content]');
	await expect.poll(() => sheet.evaluate((node) => node.getAnimations().length)).toBe(0);

	await raiseKeyboard(page, 'covers');
	// Read two frames on: the frame of the new margin must already be moving from the old place.
	const moving = await sheet.evaluate(
		(node) =>
			new Promise<boolean>((done) =>
				requestAnimationFrame(() =>
					requestAnimationFrame(() =>
						done(
							node
								.getAnimations()
								.some((animation) =>
									(animation.effect as KeyframeEffect).getKeyframes().some((key) => key.transform)
								)
						)
					)
				)
			)
	);
	expect(moving).toBe(true);
	await expectAboveKeyboard(sheet);
});

// The slide is for the keyboard alone. A turn of the phone moves the sheet's place as much, and a
// slide from the old one would send it off the screen and bring it back.
test('a bottom sheet stays put on screen as the phone turns', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Assign a patient' }).click();
	const sheet = page.locator('[data-drawer-content]');
	await expect.poll(() => sheet.evaluate((node) => node.getAnimations().length)).toBe(0);

	// How far below the screen the sheet's bottom edge gets, over the frames that follow.
	const below = sheet.evaluate(
		(node) =>
			new Promise<number>((done) => {
				let worst = 0;
				const end = performance.now() + 700;
				const frame = () => {
					worst = Math.max(worst, node.getBoundingClientRect().bottom - innerHeight);
					if (performance.now() < end) requestAnimationFrame(frame);
					else done(Math.round(worst));
				};
				requestAnimationFrame(frame);
			})
	);
	await page.setViewportSize({ width: 844, height: 390 });
	expect(await below).toBeLessThanOrEqual(0);
});

/** Opens the lab's bottom sheet and notes, from now, where each slide of it starts. */
async function openWatchedSheet(page: Page) {
	await load(page);
	await page.getByRole('button', { name: 'Assign a patient' }).click();
	const sheet = page.locator('[data-drawer-content]');
	const still = () =>
		expect.poll(() => sheet.evaluate((node) => node.getAnimations().length)).toBe(0);
	await still();
	await sheet.evaluate((node) => {
		const animate = node.animate.bind(node);
		const slides: number[] = [];
		Object.assign(window, { slides });
		node.animate = (keyframes, options) => {
			const [first] = keyframes as Keyframe[];
			slides.push(Math.round(Number(/, (-?[\d.]+)px/.exec(String(first.transform))?.[1])));
			return animate(keyframes, options);
		};
	});
	return {
		sheet,
		field: sheet.getByRole('textbox', { name: 'Patient' }),
		cancel: sheet.getByRole('button', { name: 'Cancel' }),
		/** The slides so far, once any of them had time to start and to end. */
		async slides() {
			await page.evaluate(
				() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 100)))
			);
			await still();
			return page.evaluate(() => (window as unknown as { slides: number[] }).slides);
		},
		bottom: () => sheet.evaluate((node) => Math.round(node.getBoundingClientRect().bottom))
	};
}

test('a bottom sheet slides with a keyboard that resizes the page, up and down', async ({
	page
}) => {
	const { field, cancel, slides, bottom } = await openWatchedSheet(page);
	await field.focus();
	const down = await bottom();

	await page.setViewportSize({ width: 390, height: VISIBLE });
	const [first] = await slides();
	const up = await bottom();
	// From where it was, and once.
	expect(first).toBe(down - up);
	expect(await slides()).toHaveLength(1);

	await page.setViewportSize({ width: 390, height: 844 });
	expect((await slides()).slice(1)).toEqual([up - down]);

	// A tap elsewhere takes the focus off the field before the keyboard is gone.
	await field.focus();
	await page.setViewportSize({ width: 390, height: VISIBLE });
	await slides();
	await cancel.focus();
	await page.setViewportSize({ width: 390, height: 844 });
	expect(await slides()).toHaveLength(4);
});

test('a keyboard that covers the page and then resizes it slides the sheet once', async ({
	page
}) => {
	const { field, slides } = await openWatchedSheet(page);
	await field.focus();
	await raiseKeyboard(page, 'covers');
	await slides();
	await raiseKeyboard(page, 'resizes');
	expect(await slides()).toHaveLength(1);
});

test('a window resized with no field typed in leaves the sheet in place', async ({ page }) => {
	const { cancel, slides } = await openWatchedSheet(page);
	await cancel.focus();
	await page.setViewportSize({ width: 390, height: 600 });
	expect(await slides()).toEqual([]);
});

// Each takes the focus and brings up no keyboard: a resize under it is one of the window.
const NO_KEYBOARD = [
	'<input type="checkbox">',
	'<input type="radio">',
	'<input type="range">',
	'<input type="button">',
	'<input type="color">',
	'<input type="file">',
	'<input readonly>',
	'<input inputmode="none">',
	'<div contenteditable="false" tabindex="0">Note</div>'
];

test('a page resized under a control that takes no keyboard leaves the sheet in place', async ({
	page
}) => {
	const { sheet, slides } = await openWatchedSheet(page);
	for (const html of NO_KEYBOARD) {
		await sheet.evaluate((node, html) => {
			node.insertAdjacentHTML('beforeend', html);
			(node.lastElementChild as HTMLElement).focus();
		}, html);
		await page.setViewportSize({ width: 390, height: 700 });
		expect(await slides(), html).toEqual([]);
		await page.setViewportSize({ width: 390, height: 844 });
		expect(await slides(), html).toEqual([]);
		await sheet.evaluate((node) => node.lastElementChild!.remove());
	}
});

test('a combobox list opened with the keyboard up stays above it', async ({ page }) => {
	await load(page);
	const input = page.getByRole('combobox', { name: 'Doctor' });
	await input.focus();
	await raiseKeyboard(page, 'covers');
	await input.pressSequentially('Dr');
	const list = page.getByRole('listbox');
	await expect(list).toBeVisible();
	await expectAboveKeyboard(list);
});

test('a popover with a field opened with the keyboard up stays above it', async ({ page }) => {
	await load(page);
	await raiseKeyboard(page, 'covers');
	await page.getByRole('button', { name: 'Add a note' }).click();
	const popover = page.getByRole('dialog', { name: 'Add a note' });
	await expect(popover).toBeVisible();
	await expect(popover).not.toHaveAttribute('data-entering');
	await expectAboveKeyboard(popover);
	await expect(popover.getByRole('button', { name: 'Save note' })).toBeInViewport();
});

test('the panels go back to the full height when the keyboard goes down', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Assign a patient' }).click();
	const sheet = page.getByRole('dialog', { name: 'Assign a patient' });
	await sheet.getByRole('textbox', { name: 'Patient' }).focus();
	await raiseKeyboard(page, 'covers');
	await expectAboveKeyboard(sheet);

	await page.evaluate(() => {
		const viewport = window.visualViewport!;
		delete (viewport as unknown as Record<string, unknown>).height;
		delete (viewport as unknown as Record<string, unknown>).offsetTop;
		viewport.dispatchEvent(new Event('resize'));
	});
	await expect
		.poll(async () => {
			const box = (await sheet.boundingBox())!;
			return Math.round(box.y + box.height) > VISIBLE + 100;
		})
		.toBe(true);
	const keyboardVars = await page.evaluate(() =>
		document.documentElement.style.getPropertyValue('--keyboard-inset')
	);
	expect(keyboardVars).toBe('');
});

// The keys at the palette's foot mean nothing on a phone, and would take height from the list
// above the keyboard: gone on touch, kept under a mouse.
// A context made in the test takes the file's phone options unless told otherwise.
test('the palette shows its key hints under a mouse only', async ({ browser }) => {
	for (const [options, shown] of [
		[phone, false],
		[{ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false }, true]
	] as const) {
		const context = await browser.newContext(options);
		const page = await context.newPage();
		await load(page);
		await page.getByRole('button', { name: 'Find a record' }).click();
		const panel = page.getByRole('dialog', { name: 'Command palette' });
		await expect(panel.getByRole('searchbox')).toBeFocused();
		const hints = panel.locator('[data-command-hints]');
		if (shown) await expect(hints).toBeVisible();
		else await expect(hints).toBeHidden();
		await context.close();
	}
});
