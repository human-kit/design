import { expect, test, type Locator, type Page } from '@playwright/test';

// What takes the screen stands over one backdrop: a dim, frosted where the theme's flag
// (`data-backdrop`) or the part's own `backdrop` prop says so.

async function load(page: Page) {
	await page.goto('/lab/backdrop');
	await page.locator('main[data-hydrated]').waitFor();
}

const flag = (page: Page, value: string | null) =>
	page.evaluate((value) => {
		const html = document.documentElement;
		if (value) html.setAttribute('data-backdrop', value);
		else html.removeAttribute('data-backdrop');
	}, value);

const filterOf = (page: Page) =>
	page.locator('.overlay-backdrop').evaluate((node) => getComputedStyle(node).backdropFilter);

const parts = ['Dialog', 'Drawer', 'Palette'] as const;

async function open(page: Page, name: string) {
	await page.getByRole('button', { name, exact: true }).click();
	await expect(page.locator('.overlay-backdrop')).toHaveCount(1);
}

async function close(page: Page) {
	await page.keyboard.press('Escape');
	await expect(page.locator('.overlay-backdrop')).toHaveCount(0);
}

for (const part of parts) {
	test(`${part}: dimmed, frosted with the flag, and the prop wins over it`, async ({ page }) => {
		await load(page);
		for (const [say, theme, filter] of [
			['flag', null, 'none'],
			['flag', 'blur', 'blur(6px)'],
			['flag', 'desktop:blur', 'blur(6px)'],
			['flag', 'touch:blur', 'none'],
			['blur', null, 'blur(6px)'],
			['dim', 'blur', 'none']
		] as const) {
			await flag(page, theme);
			await open(page, `${part} ${say}`);
			expect(await filterOf(page), `${say}, flag ${theme}`).toBe(filter);
			await expect(page.locator('.overlay-backdrop')).toHaveCSS(
				'background-color',
				'oklch(0 0 0 / 0.25)'
			);
			await close(page);
		}
	});
}

// What each picker is opened by, in the fixture.
const fieldButton = (page: Page, field: string) =>
	page.getByRole('group', { name: field }).first().locator('xpath=..').getByRole('button');
const pickers: Record<string, (page: Page, form: string) => Locator> = {
	Select: (page, form) => page.getByRole('combobox', { name: new RegExp(`^Select ${form}`) }),
	Combobox: (page, form) => page.getByRole('combobox', { name: `Combobox ${form}`, exact: true }),
	Autocomplete: (page, form) => page.getByRole('button', { name: `Autocomplete ${form}` }),
	DatePicker: (page, form) => fieldButton(page, `Date ${form}`),
	DateRangePicker: (page, form) =>
		page.getByRole('button', { name: 'Choose dates' }).nth(form === 'sheet' ? 0 : 1),
	TimePicker: (page, form) => fieldButton(page, `Time ${form}`),
	ColorPicker: (page, form) => page.getByRole('button', { name: new RegExp(`^Colour ${form}`) })
};

for (const [picker, opener] of Object.entries(pickers)) {
	test(`${picker}: its sheet and its dialog take the prop over the flag`, async ({ page }) => {
		await load(page);
		for (const [form, theme, filter] of [
			['sheet', null, 'blur(6px)'],
			['dialog', 'blur', 'none']
		] as const) {
			await flag(page, theme);
			await opener(page, form).click();
			await expect(page.locator('.overlay-backdrop')).toHaveCount(1);
			expect(await filterOf(page), `${form}, flag ${theme}`).toBe(filter);
			await close(page);
		}
	});
}

test('a system that asks for less transparency keeps the dim', async ({ page }) => {
	const session = await page.context().newCDPSession(page);
	await session.send('Emulation.setEmulatedMedia', {
		features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }]
	});
	await load(page);
	await flag(page, 'blur');
	for (const name of ['Dialog flag', 'Dialog blur', 'Drawer blur']) {
		await open(page, name);
		expect(await filterOf(page), name).toBe('none');
		await close(page);
	}
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test("a held card stands over the same backdrop, and takes the card's own word", async ({
		page
	}) => {
		await load(page);
		const finger = await page.context().newCDPSession(page);
		for (const [name, theme, filter] of [
			['flag', null, 'none'],
			['flag', 'touch:blur', 'blur(6px)'],
			['dim', 'blur', 'none'],
			['blur', null, 'blur(6px)']
		] as const) {
			await flag(page, theme);
			const box = (await page.getByRole('link', { name: `Card ${name}` }).boundingBox())!;
			await finger.send('Input.dispatchTouchEvent', {
				type: 'touchStart',
				touchPoints: [{ x: box.x + 10, y: box.y + box.height / 2 }]
			});
			await expect(page.locator('.overlay-backdrop')).toHaveCount(1);
			await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
			expect(await filterOf(page), `${name}, flag ${theme}`).toBe(filter);
			await page.touchscreen.tap(30, 760);
			await expect(page.locator('.overlay-backdrop')).toHaveCount(0);
		}
	});
});
