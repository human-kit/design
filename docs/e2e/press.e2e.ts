import { expect, test, type Locator, type Page } from '@playwright/test';

// A button-like part gives a little while it is pressed and springs back when let go: the theme's
// `press` utility, on the `scale` property. The tests hold the press long enough for the press-in
// to end (110ms) and wait out the spring of the release (300ms) before reading the rest.

async function load(page: Page, path: string) {
	// A docs page is heavy for the dev server: it is hydrated once its requests settle.
	test.setTimeout(90_000);
	await page.goto(path, { waitUntil: 'networkidle' });
}

const scaleOf = (locator: Locator) => locator.evaluate((node) => getComputedStyle(node).scale);

/** Holds the mouse down on the middle of the part, runs `read`, and lets go. */
async function holding<T>(page: Page, locator: Locator, read: () => Promise<T>): Promise<T> {
	const box = await locator.boundingBox();
	if (!box) throw new Error('The part is not on the page.');
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.waitForTimeout(250);
	try {
		return await read();
	} finally {
		await page.mouse.up();
	}
}

const saveButton = (page: Page) => page.getByRole('button', { name: 'Save changes' }).first();

test('a pressed button shrinks, and is back at rest once let go', async ({ page }) => {
	await load(page, '/docs/components/button');
	const button = saveButton(page);
	expect(await scaleOf(button)).toBe('none');

	const pressed = await holding(page, button, () =>
		button.evaluate((node: HTMLElement) => ({
			scale: getComputedStyle(node).scale,
			transform: getComputedStyle(node).transform,
			width: node.getBoundingClientRect().width / node.offsetWidth
		}))
	);
	expect(pressed.scale).toBe('0.955');
	// `scale`, not `transform`: the layout box is untouched, only the paint shrinks.
	expect(pressed.transform).toBe('none');
	expect(pressed.width).toBeLessThan(0.985);

	// At rest no scale is left set, so the label is drawn on the pixel grid again.
	await expect.poll(() => scaleOf(button)).toBe('none');
});

test('the press goes deeper on a small box than on a large one', async ({ page }) => {
	await load(page, '/docs/components/button');
	const button = saveButton(page);
	for (const [size, scale] of [
		['Small', '0.945'],
		['Large', '0.965']
	]) {
		await page.getByRole('combobox', { name: 'size' }).click();
		await page.getByRole('option', { name: size, exact: true }).click();
		expect(await holding(page, button, () => scaleOf(button))).toBe(scale);
	}

	await load(page, '/docs/components/toggle-group');
	const item = page.getByRole('button', { name: 'Mine' }).first();
	expect(await holding(page, item, () => scaleOf(item))).toBe('0.955');
});

test('a toggle of an outline group gives a little, as one on a rail does', async ({ page }) => {
	await load(page, '/docs/components/toggle-group');
	const item = () => page.getByRole('button', { name: 'Mine' }).first();

	// Each is a chip of its own inside the box, with no edge shared with its neighbours.
	await page.getByRole('combobox').filter({ hasText: 'Ghost' }).click();
	await page.getByRole('option', { name: 'Outline' }).click();
	expect(await holding(page, item(), () => scaleOf(item()))).toBe('0.955');

	await page.getByRole('combobox').filter({ hasText: 'Outline' }).click();
	await page.getByRole('option', { name: 'Segment' }).click();
	expect(await holding(page, item(), () => scaleOf(item()))).toBe('0.955');
});

test('the chip of a segmented control shrinks with the picked option', async ({ page }) => {
	await load(page, '/docs/components/tabs');
	await page.getByRole('combobox').filter({ hasText: 'Line' }).click();
	await page.getByRole('option', { name: 'Segment' }).click();
	const list = page.locator('main [role=tablist]').first();
	const chip = list.locator('[data-tabs-indicator]');
	const picked = list.getByRole('tab').first();
	expect(await holding(page, picked, () => scaleOf(chip))).toBe('0.955');
	await expect.poll(() => scaleOf(chip)).toBe('none');
	// A press on another tab leaves the chip alone.
	expect(await holding(page, list.getByRole('tab').nth(1), () => scaleOf(chip))).toBe('none');
});

test('a segmented tab gives a little, a line tab does not move', async ({ page }) => {
	await load(page, '/docs/components/tabs');
	const lineTab = page.locator('main [role=tablist]').first().getByRole('tab').nth(1);
	expect(await holding(page, lineTab, () => scaleOf(lineTab))).toBe('none');

	await page.getByRole('combobox').filter({ hasText: 'Line' }).click();
	await page.getByRole('option', { name: 'Segment' }).click();
	const tab = page.locator('main [role=tablist]').first().getByRole('tab').nth(2);
	expect(await holding(page, tab, () => scaleOf(tab))).toBe('0.955');
});

test('with reduced motion a pressed button does not move', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page, '/docs/components/button');
	const button = saveButton(page);
	expect(await holding(page, button, () => scaleOf(button))).toBe('none');
});

test('a disabled button does not move', async ({ page }) => {
	await load(page, '/docs/components/button');
	await page.getByRole('button', { name: 'Disabled', exact: true }).click();
	const button = saveButton(page);
	await expect(button).toBeDisabled();
	expect(await holding(page, button, () => scaleOf(button))).toBe('none');

	// A disabled link button, which keeps its place in the page as `aria-disabled`.
	const archived = page.getByRole('link', { name: 'Archived' });
	expect(await holding(page, archived, () => scaleOf(archived))).toBe('none');
});

test.describe('on a touch device', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	test('a finger held on a button shrinks it, and lifting it lets go', async ({ page }) => {
		await load(page, '/docs/components/button');
		const button = saveButton(page);
		await button.scrollIntoViewIfNeeded();
		const box = await button.boundingBox();
		if (!box) throw new Error('The button is not on the page.');
		const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
		await page.waitForTimeout(250);
		expect(await scaleOf(button)).toBe('0.955');
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await expect.poll(() => scaleOf(button)).toBe('none');
	});
});

// The fixture of the touch density holds the triggers: a form of filters (almara's) with a search
// field over a full-width filled select whose options open in a sheet, the same select drawn as a
// full-width button, a small button-look select and a full-width button; and above it the fields.
async function loadFixture(page: Page) {
	await load(page, '/lab/touch');
	await page.locator('main[data-hydrated]').waitFor();
}

const sheetForm = (page: Page) => page.locator('[data-sheet-form]');

/** The scale while the mouse holds the part, and once let go with its overlay open. */
async function pressAndOpen(page: Page, trigger: Locator) {
	await trigger.scrollIntoViewIfNeeded();
	const held = await holding(page, trigger, () => scaleOf(trigger));
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	// The spring of the release has run out: what is left is the open state's own.
	await page.waitForTimeout(400);
	const open = await scaleOf(trigger);
	await page.keyboard.press('Escape');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	return { held, open };
}

test('a trigger drawn as a field does not give under a press, nor while open', async ({ page }) => {
	await loadFixture(page);
	const fields = page.locator('[data-family=fields]');
	const triggers = [
		sheetForm(page).locator('[aria-label="Provincia"]'),
		fields.locator('[aria-label="Show options"]').first(),
		fields.locator('[aria-label="Choose a date"]').first(),
		fields.locator('[aria-label="Choose a time"]').first()
	];
	for (const trigger of triggers) {
		expect(await pressAndOpen(page, trigger)).toEqual({ held: 'none', open: 'none' });
	}
});

test('a button-look trigger gives under the press and is back at its size once open', async ({
	page
}) => {
	await loadFixture(page);
	const select = sheetForm(page).locator('[aria-label="Provincia (botón)"]');
	expect(await pressAndOpen(page, select)).toEqual({ held: '0.945', open: 'none' });
	// The primitive keeps it marked pressed while open: the fill holds, the size does not.
	const menu = page.getByRole('button', { name: 'Disponibles primero' });
	await menu.scrollIntoViewIfNeeded();
	const held = await holding(page, menu, () => scaleOf(menu));
	expect(held).toBe('0.945');
	await expect(menu).toHaveAttribute('data-pressed', 'true');
	await page.waitForTimeout(400);
	expect(await scaleOf(menu)).toBe('none');
	await page.keyboard.press('Escape');

	await load(page, '/docs/components/popover');
	const popover = page.locator('main button[aria-haspopup=dialog]').first();
	expect(await pressAndOpen(page, popover)).toEqual({ held: '0.955', open: 'none' });
});

test('a full-width button sinks its fill but keeps its width', async ({ page }) => {
	await loadFixture(page);
	const apply = sheetForm(page).getByRole('button', { name: 'Aplicar filtros' });
	await apply.scrollIntoViewIfNeeded();
	const pressed = await holding(page, apply, () =>
		apply.evaluate((node) => ({
			scale: getComputedStyle(node).scale,
			pressed: node.hasAttribute('data-pressed')
		}))
	);
	expect(pressed).toEqual({ scale: 'none', pressed: true });
	const city = sheetForm(page).locator('[aria-label="Ciudad"]');
	expect(await pressAndOpen(page, city)).toEqual({ held: 'none', open: 'none' });
});

test.describe('a trigger with its sheet open on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	/** Taps the part with a finger and returns its scale while the finger is down. */
	async function tap(page: Page, part: Locator) {
		await part.scrollIntoViewIfNeeded();
		const box = await part.boundingBox();
		if (!box) throw new Error('The part is not on the page.');
		const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
		await page.waitForTimeout(250);
		const held = await scaleOf(part);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		return held;
	}

	test('is at its full size, as wide as the search field above it', async ({ page }) => {
		await loadFixture(page);
		const form = sheetForm(page);
		// The search field's box, the first in the form.
		const search = form.locator(':scope > *').first();
		const searchWidth = () => search.evaluate((node) => node.getBoundingClientRect().width);
		for (const name of ['Provincia', 'Ciudad']) {
			const trigger = form.locator(`[aria-label="${name}"]`);
			expect(await tap(page, trigger)).toBe('none');
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			await page.waitForTimeout(400);
			expect(await scaleOf(trigger)).toBe('none');
			const width = await trigger.evaluate((node) => node.getBoundingClientRect().width);
			expect(Math.abs(width - (await searchWidth()))).toBeLessThan(1);
			await page.getByRole('button', { name: 'Done' }).click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			// The sheet slides away before the page under it takes a touch again.
			await expect(page.getByRole('dialog')).toHaveCount(0);
			await page.waitForTimeout(400);
		}

		const small = form.locator('[aria-label="Provincia (botón)"]');
		expect(await tap(page, small)).toBe('0.945');
		await expect(small).toHaveAttribute('aria-expanded', 'true');
		await page.waitForTimeout(400);
		expect(await scaleOf(small)).toBe('none');
	});
});
