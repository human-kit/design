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
	expect(pressed.scale).toBe('0.97');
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
		['Small', '0.96'],
		['Large', '0.98']
	]) {
		await page.getByRole('combobox', { name: 'size' }).click();
		await page.getByRole('option', { name: size, exact: true }).click();
		expect(await holding(page, button, () => scaleOf(button))).toBe(scale);
	}

	await load(page, '/docs/components/toggle-group');
	const item = page.getByRole('button', { name: 'Mine' }).first();
	expect(await holding(page, item, () => scaleOf(item))).toBe('0.97');
});

test('a toggle joined into an outline group does not move, one on a rail does', async ({
	page
}) => {
	await load(page, '/docs/components/toggle-group');
	const item = () => page.getByRole('button', { name: 'Mine' }).first();

	await page.getByRole('combobox').filter({ hasText: 'Ghost' }).click();
	await page.getByRole('option', { name: 'Outline' }).click();
	expect(await holding(page, item(), () => scaleOf(item()))).toBe('none');

	await page.getByRole('combobox').filter({ hasText: 'Outline' }).click();
	await page.getByRole('option', { name: 'Segment' }).click();
	expect(await holding(page, item(), () => scaleOf(item()))).toBe('0.97');
});

test('a segmented tab gives a little, a line tab does not move', async ({ page }) => {
	await load(page, '/docs/components/tabs');
	const lineTab = page.locator('main [role=tablist]').first().getByRole('tab').nth(1);
	expect(await holding(page, lineTab, () => scaleOf(lineTab))).toBe('none');

	await page.getByRole('combobox').filter({ hasText: 'Line' }).click();
	await page.getByRole('option', { name: 'Segment' }).click();
	const tab = page.locator('main [role=tablist]').first().getByRole('tab').nth(2);
	expect(await holding(page, tab, () => scaleOf(tab))).toBe('0.97');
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
		expect(await scaleOf(button)).toBe('0.97');
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await expect.poll(() => scaleOf(button)).toBe('none');
	});
});
