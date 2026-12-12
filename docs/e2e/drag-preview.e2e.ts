import { expect, test, type Locator, type Page } from '@playwright/test';

// The copy that follows the pointer, on the docs pages themselves: each demo there sits in a block
// with `content-visibility: auto`, which contains its layout, and a `position: fixed` copy inside
// it was placed in the block's box, hundreds of pixels off the finger. The copy is drawn under the
// body now. A finger long-presses an item, a mouse drags it, and the copy must stay under either.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function open(page: Page, path: string) {
	await page.goto(path);
	// The demos' blocks take `content-visibility` once the page has hydrated and settled: the case
	// that broke the copy.
	await page
		.locator('.doc-block[style*="content-visibility"]')
		.first()
		.waitFor({ state: 'attached' });
}

type Point = { x: number; y: number };

/**
 * Presses on `grip` (a finger rests past the long press first), moves 48px right and 40px down,
 * and returns how far the copy under the pointer is from where it should be: the point pressed
 * on the item, carried along with the pointer.
 */
async function dragOffset(page: Page, grip: Locator, touch: boolean): Promise<Point> {
	await grip.scrollIntoViewIfNeeded();
	const item = grip.locator('xpath=ancestor-or-self::*[@data-sortable-item][1]');
	const itemBox = await item.boundingBox();
	const gripBox = await grip.boundingBox();
	if (!itemBox || !gripBox) throw new Error('Nothing to drag');
	// Off the grip's edge a little: on a phone the hit area of a checkbox beside it can reach in.
	const start = {
		x: gripBox.x + Math.min(6, gripBox.width / 2),
		y: gripBox.y + gripBox.height / 2
	};
	const grabbed = { x: start.x - itemBox.x, y: start.y - itemBox.y };
	const path = Array.from({ length: 8 }, (_, i) => ({
		x: start.x + 6 * (i + 1),
		y: start.y + 5 * (i + 1)
	}));
	const end = path[path.length - 1];

	let release: () => Promise<unknown>;
	if (touch) {
		const cdp = await page.context().newCDPSession(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
		await send('touchStart', start);
		// Past the 250ms a finger rests on an item without a grip before it picks the item up.
		await page.waitForTimeout(400);
		for (const point of path) await send('touchMove', point);
		release = () => send('touchEnd');
	} else {
		await page.mouse.move(start.x, start.y);
		await page.mouse.down();
		for (const point of path) await page.mouse.move(point.x, point.y);
		release = () => page.mouse.up();
	}

	const overlay = page.locator('[data-sortable-overlay]');
	await expect(overlay).toHaveCount(1);
	// The next frame paints the last move.
	await page.evaluate(() => new Promise(requestAnimationFrame));
	const copy = await overlay.boundingBox();
	await release();
	await expect(overlay).toHaveCount(0);
	if (!copy) throw new Error('No copy under the pointer');
	return { x: copy.x + grabbed.x - end.x, y: copy.y + grabbed.y - end.y };
}

const cases = [
	{
		name: 'Kanban, limits and locked columns: a card without a grip',
		path: '/docs/components/kanban',
		grip: (page: Page) => page.locator('[data-drag-key="card:consent"]')
	},
	{
		name: 'Kanban, cards with clicks of their own (3.2): a card by its grip',
		path: '/docs/components/kanban',
		grip: (page: Page) => page.locator('[data-drag-key="card:call"] [data-sortable-handle]')
	},
	{
		name: 'Sortable, limits (3.2): a row by its grip',
		path: '/docs/components/sortable',
		grip: (page: Page) => page.locator('[data-drag-key="tuesday"] [data-sortable-handle]')
	}
];

for (const touch of [true, false]) {
	test.describe(touch ? 'a finger drags in a demo' : 'a mouse drags in a demo', () => {
		if (touch) test.use(phone);

		for (const { name, path, grip } of cases) {
			test(`the copy stays under the pointer: ${name}`, async ({ page }) => {
				await open(page, path);
				const offset = await dragOffset(page, grip(page), touch);
				expect(Math.abs(offset.x)).toBeLessThanOrEqual(2);
				expect(Math.abs(offset.y)).toBeLessThanOrEqual(2);
			});
		}

		test('the copy stays under the pointer on a board scrolled sideways', async ({ page }) => {
			await open(page, '/docs/components/kanban');
			const card = page.locator('[data-drag-key="card:billing"]');
			await card.scrollIntoViewIfNeeded();
			// The board scrolls a column over, and the page is scrolled down to the demo.
			const scrolled = await card.evaluate((node) => {
				const board = node.closest<HTMLElement>('[data-kanban-board]')!;
				board.scrollLeft = 120;
				let down = 0;
				for (let n = board.parentElement; n; n = n.parentElement) down += n.scrollTop;
				return { sideways: board.scrollLeft, down };
			});
			expect(scrolled.sideways).toBeGreaterThan(0);
			expect(scrolled.down).toBeGreaterThan(0);
			const offset = await dragOffset(page, card, touch);
			expect(Math.abs(offset.x)).toBeLessThanOrEqual(2);
			expect(Math.abs(offset.y)).toBeLessThanOrEqual(2);
		});

		test('the copy is drawn under the body', async ({ page }) => {
			test.skip(touch, 'the same copy under a finger');
			await open(page, '/docs/components/kanban');
			const card = page.locator('[data-drag-key="card:consent"]');
			await card.scrollIntoViewIfNeeded();
			const box = (await card.boundingBox())!;
			await page.mouse.move(box.x + 20, box.y + box.height / 2);
			await page.mouse.down();
			await page.mouse.move(box.x + 40, box.y + box.height / 2 + 20, { steps: 4 });
			const parent = await page
				.locator('[data-sortable-overlay]')
				.evaluate((node) => node.closest('main') === null);
			expect(parent).toBe(true);
			await page.mouse.up();
			await expect(page.locator('[data-sortable-overlay]')).toHaveCount(0);
		});
	});
}

/**
 * Samples the first row's menu button on every frame of the playground's morph after `toggle`:
 * the distance of its end from the row's end, and its opacity.
 */
async function sampleMenuButton(page: Page, toggle: Locator) {
	await page.evaluate(() => {
		const samples: { end: number; opacity: number }[] = [];
		(window as unknown as { samples: typeof samples }).samples = samples;
		const t0 = performance.now();
		const frame = () => {
			const row = document.querySelector('[data-sortable-list] > [data-drag-key]');
			const button = row?.querySelector('[data-sortable-move-targets]');
			if (row && button) {
				const rowBox = row.getBoundingClientRect();
				const style = getComputedStyle(row);
				const rowEnd = rowBox.right - parseFloat(style.paddingRight);
				samples.push({
					end: Math.round(rowEnd - button.getBoundingClientRect().right),
					opacity: Number(getComputedStyle(button).opacity)
				});
			}
			if (performance.now() - t0 < 400) requestAnimationFrame(frame);
		};
		requestAnimationFrame(frame);
	});
	await toggle.click();
	await page.waitForTimeout(500);
	return page.evaluate(
		() => (window as unknown as { samples: { end: number; opacity: number }[] }).samples
	);
}

for (const touch of [false, true]) {
	test.describe(touch ? 'the playground under touch' : 'the playground under a pointer', () => {
		if (touch) test.use(phone);

		test('the menu of moves grows and shrinks at the end of its row', async ({ page }) => {
			await open(page, '/docs/components/sortable');
			const toggle = page.getByRole('button', { name: 'Menu of moves', exact: true });
			await page.locator('[data-drag-key="check-in"]').scrollIntoViewIfNeeded();
			for (const step of ['off', 'on']) {
				const samples = await sampleMenuButton(page, toggle);
				expect(samples.length, `frames with the button, turned ${step}`).toBeGreaterThan(3);
				// Its end holds at the row's end, as the room the `auto` margin gives: it used to grow
				// beside the text and jump to the end on the last frame.
				for (const { end } of samples) expect(Math.abs(end)).toBeLessThanOrEqual(1);
				// Under a mouse it rests unseen until the row is hovered: it must not flash in.
				if (!touch) for (const { opacity } of samples) expect(opacity).toBe(0);
			}
		});
	});
}
