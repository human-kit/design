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
	// At the middle of a grip, or 20px into a card that is its own grip.
	const start = {
		x: gripBox.x + Math.min(20, gripBox.width / 2),
		y: gripBox.y + gripBox.height / 2
	};
	// The press must land on the grip. Just scrolled into view, a demo's block can still skip its
	// content (`content-visibility`) for a frame, and the press would go to the block. On a phone,
	// a checkbox beside a grip once laid its hit area over half of it.
	await expect
		.poll(() =>
			grip.evaluate((node, { x, y }) => node.contains(document.elementFromPoint(x, y)), start)
		)
		.toBe(true);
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
 * Turns `toggle` and reads the first row's menu button through the playground's morph: each
 * animation in the list is held at the same points of its run, so slow and fast machines read the
 * same frames. At each, the distance of the button's end from the row's content end, and its
 * opacity.
 */
async function sampleMenuButton(page: Page, toggle: Locator) {
	await toggle.click();
	return page.evaluate(() => {
		const list = document.querySelector('[data-sortable-list]')!;
		const animations = list.getAnimations({ subtree: true });
		for (const animation of animations) animation.pause();
		const samples: { at: number; end: number; opacity: number }[] = [];
		for (const at of [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200]) {
			for (const animation of animations) animation.currentTime = at;
			const row = list.querySelector(':scope > [data-drag-key]')!;
			const button = row.querySelector('[data-sortable-move-targets]');
			if (!button) continue;
			const rowEnd =
				row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight);
			// The box the layout gives it, without the scale it grows from: the morph scales it
			// about its middle.
			const box = button.getBoundingClientRect();
			const scale = parseFloat(getComputedStyle(button).scale) || 1;
			const right = (box.left + box.right) / 2 + box.width / scale / 2;
			samples.push({ at, end: rowEnd - right, opacity: Number(getComputedStyle(button).opacity) });
		}
		for (const animation of animations) animation.finish();
		return samples;
	});
}

for (const touch of [false, true]) {
	test.describe(touch ? 'the playground under touch' : 'the playground under a pointer', () => {
		if (touch) test.use(phone);

		test('the menu of moves grows and shrinks at the end of its row', async ({ page }) => {
			await open(page, '/docs/components/sortable');
			// On a phone the props are a settings list, and the flag is its row's switch.
			const toggle = touch
				? page.locator('[data-settings-list]').getByRole('switch', { name: 'Menu of moves' })
				: page.getByRole('button', { name: 'Menu of moves', exact: true });
			await page.locator('[data-drag-key="check-in"]').scrollIntoViewIfNeeded();
			for (const step of ['off', 'on']) {
				const samples = await sampleMenuButton(page, toggle);
				expect(samples.length, `frames with the button, turned ${step}`).toBeGreaterThan(3);
				// Its end holds at the row's end, as the room the `auto` margin gives: it used to grow
				// beside the text and jump to the end on the last frame.
				for (const { at, end } of samples) {
					expect(Math.abs(end), `end off the row's at ${at}ms, turned ${step}`).toBeLessThan(0.5);
				}
				// Under a mouse it rests unseen until the row is hovered: it must not flash in.
				if (!touch) for (const { opacity } of samples) expect(opacity).toBe(0);
				await page.evaluate(() => new Promise(requestAnimationFrame));
			}
		});
	});
}

// The copy is the item's own markup. Stripped of every inline style, the hidden native input of a
// checkbox showed in the copy as a second box beside the drawn one.
test('the copy of a card with a checkbox draws one box, not two', async ({ page }) => {
	await open(page, '/docs/components/kanban');
	const grip = page.locator('[data-drag-key="card:call"] [data-sortable-handle]');
	await grip.scrollIntoViewIfNeeded();
	const box = await grip.boundingBox();
	if (!box) throw new Error('Nothing to drag');
	await expect
		.poll(() =>
			grip.evaluate((node) => {
				const rect = node.getBoundingClientRect();
				const at = [rect.x + rect.width / 2, rect.y + rect.height / 2] as const;
				return node.contains(document.elementFromPoint(...at));
			})
		)
		.toBe(true);
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + 60, box.y + 40, { steps: 6 });
	const input = page.locator('[data-sortable-overlay] input');
	await expect(input).toHaveCount(1);
	await expect(input).toHaveCSS('opacity', '0');
	await expect(input).toHaveCSS('position', 'absolute');
	await page.mouse.up();
});
