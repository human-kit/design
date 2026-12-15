import { expect, test, type Locator, type Page } from '@playwright/test';

// Where a drag lands is aimed with what is carried, not with the pointer: the primitive takes the
// list the carried item covers most, and the place between the items its centre falls between. A
// card grabbed by its edge and laid almost whole over the next column once still dropped back in
// its own, as the pointer had not crossed yet. Each case grabs an item near its leading edge, so the
// pointer lags far behind the centre, and checks the target while carried and the place after the
// drop, with a mouse and with a finger.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

type Point = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

async function open(page: Page, path: string) {
	await page.goto(path);
	// Hydrated and settled: the demos' blocks take `content-visibility` only then.
	await page
		.locator('.doc-block[style*="content-visibility"]')
		.first()
		.waitFor({ state: 'attached' });
}

async function box(locator: Locator): Promise<Box> {
	const rect = await locator.boundingBox();
	if (!rect) throw new Error('Not on the page');
	return rect;
}

/**
 * Where to hold the centre of an item `width` wide so that the part of it in the viewport is
 * centred on `x`: a drag scrolls by that part, and on a phone a card held at the board's edge
 * runs past the screen.
 */
function heldAt(page: Page, x: number, width: number) {
	const viewport = page.viewportSize()?.width ?? Infinity;
	return x + width / 2 <= viewport ? x : 2 * x - viewport + width / 2;
}

const centreOf = (rect: Box): Point => ({
	x: rect.x + rect.width / 2,
	y: rect.y + rect.height / 2
});

/**
 * Picks `item` up 8px inside its leading edge, with a mouse or a finger (which rests past the long
 * press first), and returns a hand that moves the item's centre to a point, in small steps, and
 * lets it go.
 */
async function grab(page: Page, item: Locator, touch: boolean) {
	await item.scrollIntoViewIfNeeded();
	const start = await box(item);
	const press = { x: start.x + 8, y: start.y + start.height / 2 };
	// The pointer stays this far from the item's centre for the whole drag.
	const lag = { x: centreOf(start).x - press.x, y: centreOf(start).y - press.y };
	await expect
		.poll(() =>
			item.evaluate((node, { x, y }) => node.contains(document.elementFromPoint(x, y)), press)
		)
		.toBe(true);

	let pointer = press;
	let send: (point: Point) => Promise<unknown>;
	let release: () => Promise<unknown>;
	if (touch) {
		const cdp = await page.context().newCDPSession(page);
		const touchEvent = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
		await touchEvent('touchStart', press);
		// Past the 250ms a finger rests on an item without a grip.
		await page.waitForTimeout(400);
		send = (point) => touchEvent('touchMove', point);
		release = () => touchEvent('touchEnd');
	} else {
		await page.mouse.move(press.x, press.y);
		await page.mouse.down();
		send = (point) => page.mouse.move(point.x, point.y);
		release = () => page.mouse.up();
	}
	await send({ x: press.x + 4, y: press.y + 4 });
	pointer = { x: press.x + 4, y: press.y + 4 };
	await expect(page.locator('[data-sortable-overlay]')).toHaveCount(1);

	return {
		/** Moves the item's centre to `centre`; the pointer ends `lag` behind it. */
		async centreAt(centre: Point) {
			const to = { x: centre.x - lag.x, y: centre.y - lag.y };
			const from = pointer;
			for (let step = 1; step <= 10; step++) {
				await send({
					x: from.x + ((to.x - from.x) * step) / 10,
					y: from.y + ((to.y - from.y) * step) / 10
				});
			}
			pointer = to;
			// The next frame reads the last move.
			await page.evaluate(() => new Promise(requestAnimationFrame));
			return to;
		},
		async drop() {
			await release();
			await expect(page.locator('[data-sortable-overlay]')).toHaveCount(0);
		}
	};
}

const cardsIn = (column: Locator) =>
	column
		.locator('[data-kanban-card]')
		.evaluateAll((nodes) =>
			nodes.map((node) => node.getAttribute('data-drag-key')?.replace('card:', '') ?? '')
		);

for (const touch of [false, true]) {
	test.describe(touch ? 'a finger aims with the card' : 'a mouse aims with the card', () => {
		if (touch) test.use(phone);

		test('a card whose centre is past the next column goes there, though the pointer is not', async ({
			page
		}) => {
			await open(page, '/docs/components/kanban');
			const board = page
				.locator('[data-kanban-board]')
				.filter({ has: page.locator('[data-column-id="discharged"]') });
			const referred = board.locator('[data-column-id="referred"]');
			const tests = board.locator('[data-column-id="tests"]');
			const card = board.locator('[data-drag-key="card:ramirez"]');
			const hand = await grab(page, card, touch);

			const from = await box(referred);
			const to = await box(tests);
			const marta = await box(tests.locator('[data-drag-key="card:castro"]'));
			// Most of the card over Tests, a little above Marta Castro's middle: the list it covers
			// most takes it.
			const pointer = await hand.centreAt({ x: to.x + to.width * 0.2, y: centreOf(marta).y - 6 });
			expect(pointer.x).toBeLessThan(from.x + from.width);

			await expect(tests).toHaveAttribute('data-drop-target', 'true');
			await expect(referred).not.toHaveAttribute('data-drop-target', 'true');
			await hand.drop();
			expect(await cardsIn(tests)).toEqual(['ramirez', 'castro']);
			expect(await cardsIn(referred)).toEqual(['ortega']);
		});

		test('a card goes to an empty column off the edge, the board scrolling to it', async ({
			page
		}) => {
			await open(page, '/docs/components/kanban');
			const board = page
				.locator('[data-kanban-board]')
				.filter({ has: page.locator('[data-column-id="discharged"]') });
			const discharged = board.locator('[data-column-id="discharged"]');
			const card = board.locator('[data-drag-key="card:ortega"]');
			const hand = await grab(page, card, touch);

			// Near the board's edge, the board scrolls until the empty column is in sight, and the
			// target follows the scroll.
			const edge = await box(board);
			const carried = await box(card);
			await hand.centreAt({
				x: heldAt(page, edge.x + edge.width - 12, carried.width),
				y: centreOf(carried).y
			});
			await expect
				.poll(() => board.evaluate((node) => node.scrollWidth - node.clientWidth - node.scrollLeft))
				.toBeLessThan(2);
			await expect(discharged).toHaveAttribute('data-drop-target', 'true');

			// Back from the edge, in the empty space low in the tray.
			const tray = await box(discharged);
			await hand.centreAt({
				x: Math.min(centreOf(tray).x, edge.x + edge.width - 60),
				y: tray.y + tray.height - 12
			});
			await expect(discharged).toHaveAttribute('data-drop-target', 'true');
			await hand.drop();
			expect(await cardsIn(discharged)).toEqual(['ortega']);
		});

		test('a card under the last one of a short column goes to its end', async ({ page }) => {
			await open(page, '/docs/components/kanban');
			const board = page
				.locator('[data-kanban-board]')
				.filter({ has: page.locator('[data-column-id="discharged"]') });
			const tests = board.locator('[data-column-id="tests"]');
			const card = board.locator('[data-drag-key="card:ortega"]');
			const hand = await grab(page, card, touch);

			const tray = await box(tests);
			const marta = await box(tests.locator('[data-drag-key="card:castro"]'));
			await hand.centreAt({ x: tray.x + 40, y: marta.y + marta.height + 16 });
			await expect(tests).toHaveAttribute('data-drop-target', 'true');
			await hand.drop();
			expect(await cardsIn(tests)).toEqual(['castro', 'ortega']);
		});

		test('a full or a locked column still refuses the card', async ({ page }) => {
			await open(page, '/docs/components/kanban');
			const board = page
				.locator('[data-kanban-board]')
				.filter({ has: page.locator('[data-column-id="archive"]') });
			const backlog = board.locator('[data-column-id="backlog"]');
			const doing = board.locator('[data-column-id="doing"]');
			const archive = board.locator('[data-column-id="archive"]');
			const card = board.locator('[data-drag-key="card:consent"]');
			const hand = await grab(page, card, touch);

			// Over "In progress", full at two cards.
			const full = await box(doing);
			await hand.centreAt({ x: full.x + 40, y: centreOf(await box(card)).y });
			await expect(doing).not.toHaveAttribute('data-drop-target', 'true');

			// Over "Archive", locked, the board scrolled to it.
			const edge = await box(board);
			await hand.centreAt({
				x: heldAt(page, edge.x + edge.width - 12, (await box(card)).width),
				y: centreOf(full).y
			});
			await expect
				.poll(() => board.evaluate((node) => node.scrollWidth - node.clientWidth - node.scrollLeft))
				.toBeLessThan(2);
			const locked = await box(archive);
			await hand.centreAt({
				x: Math.min(centreOf(locked).x, edge.x + edge.width - 60),
				y: centreOf(locked).y
			});
			await expect(archive).not.toHaveAttribute('data-drop-target', 'true');
			await hand.drop();
			expect(await cardsIn(backlog)).toEqual(['consent', 'reminders']);
			expect(await cardsIn(doing)).toEqual(['billing', 'labs']);
			expect(await cardsIn(archive)).toEqual(['v1']);
		});

		test('a row without a grip swaps once its centre passes the next one', async ({ page }) => {
			// On a phone the row is wider than its box and scrolls under the drag, which moves the
			// places on; the cards above aim the same way under a finger.
			test.skip(touch, 'the row scrolls on a phone');
			await open(page, '/docs/components/sortable');
			const list = page.getByRole('list', { name: 'Table columns' });
			const first = list.locator('[data-drag-key="name"]');
			const hand = await grab(page, first, touch);
			const second = await box(list.locator('[data-drag-key="doctor"]'));

			// Past the middle of "Doctor", with the pointer short of it: the pointer alone would not swap.
			const pointer = await hand.centreAt({
				x: centreOf(second).x + 6,
				y: centreOf(second).y
			});
			expect(pointer.x).toBeLessThan(centreOf(second).x);
			await hand.drop();
			const order = await list
				.locator('[data-sortable-item]')
				.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-drag-key')));
			expect(order).toEqual(['doctor', 'name', 'clinic', 'cycle']);
		});
	});
}

test('a row by its grip goes to the list its centre is over', async ({ page }) => {
	await page.goto('/lab/drag');
	await page.locator('main[data-hydrated]').waitFor();
	const sortable = page.getByTestId('sortable');
	const waiting = sortable.getByRole('list', { name: 'Waiting room' });
	const consult = sortable.getByRole('list', { name: 'In consultation' });
	const grip = sortable.getByRole('button', { name: 'Move Marta Castro' });
	const row = await box(sortable.locator('[data-drag-key="castro"]'));
	const gripBox = await box(grip);
	const press = centreOf(gripBox);
	const lag = centreOf(row).x - press.x;

	await page.mouse.move(press.x, press.y);
	await page.mouse.down();
	await page.mouse.move(press.x + 6, press.y + 4, { steps: 3 });
	// Most of the row over "In consultation", under Julián Peña; the grip still over "Waiting room".
	const target = await box(consult);
	const pena = await box(consult.getByRole('listitem').first());
	const x = target.x + row.width * 0.2 - lag;
	await page.mouse.move(x, pena.y + pena.height + 4, { steps: 12 });
	expect(x).toBeLessThan((await box(waiting)).x + (await box(waiting)).width);
	await expect(consult).toHaveAttribute('data-receiving', 'true');
	await page.mouse.up();
	await expect(page.getByTestId('list-order')).toHaveText(
		'waiting:ramirez,ortega consult:pena,castro done:'
	);
});
