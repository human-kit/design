import { expect, test, type Locator, type Page } from '@playwright/test';

// A column carried along a board once emptied the columns it passed: the primitive writes
// `--sortable-shift` only on an item that moves, a custom property is inherited, and the cards of
// a column that made room took its shift, so they slid down by a column's width, out of their
// tray. Each case carries a column (or a card) with a mouse and with a finger, checks that every
// card of every other column is still drawn in its tray, and reads the order after the drop.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

type Point = { x: number; y: number };

async function box(locator: Locator) {
	const rect = await locator.boundingBox();
	if (!rect) throw new Error('Not on the page');
	return rect;
}

/**
 * The board in sight, scrolled sideways to `left`, or to bring `left` to its middle. A phone shows
 * little more than a column, and a drag within 48px of the board's edge scrolls it.
 */
async function show(board: Locator, left: number | Locator = 0) {
	await board.scrollIntoViewIfNeeded();
	if (typeof left === 'number') {
		await board.evaluate((node, left) => (node.scrollLeft = left), left);
	} else {
		await left.evaluate((node) => node.scrollIntoView({ block: 'nearest', inline: 'center' }));
	}
}

/**
 * Picks `item` up by `grip`, at `along` of the grip's width (clear of the board's edges, which
 * scroll it), with a mouse or a finger (which rests past the long press first). It returns a hand
 * that moves the item's centre to a point in small steps, since a drag aims with what it
 * carries, and lets it go.
 */
async function pickUp(
	page: Page,
	board: Locator,
	grip: Locator,
	item: Locator,
	touch: boolean,
	along = 0.5
) {
	const start = await box(grip);
	const frame = await box(board);
	const right = Math.min(frame.x + frame.width, page.viewportSize()?.width ?? Infinity);
	const press: Point = {
		x: Math.max(frame.x + 56, Math.min(start.x + start.width * along, right - 56)),
		y: start.y + start.height / 2
	};
	const carried = await box(item);
	// The pointer stays this far from the item's centre for the whole drag.
	const lag = {
		x: carried.x + carried.width / 2 - press.x,
		y: carried.y + carried.height / 2 - press.y
	};

	let send: (point: Point) => Promise<unknown>;
	let release: () => Promise<unknown>;
	if (touch) {
		const cdp = await page.context().newCDPSession(page);
		const touchEvent = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
		await touchEvent('touchStart', press);
		await page.waitForTimeout(400);
		send = (point) => touchEvent('touchMove', point);
		release = () => touchEvent('touchEnd');
	} else {
		await page.mouse.move(press.x, press.y);
		await page.mouse.down();
		send = (point) => page.mouse.move(point.x, point.y);
		release = () => page.mouse.up();
	}
	let pointer = { x: press.x + 4, y: press.y + 4 };
	await send(pointer);
	await expect(page.locator('[data-sortable-overlay]')).toHaveCount(1);

	return {
		async centreAt(centre: Point) {
			const to = { x: centre.x - lag.x, y: centre.y - lag.y };
			const from = pointer;
			for (let step = 1; step <= 12; step++) {
				await send({
					x: from.x + ((to.x - from.x) * step) / 12,
					y: from.y + ((to.y - from.y) * step) / 12
				});
			}
			pointer = to;
			// Past the 150ms the items take to make room.
			await page.waitForTimeout(300);
		},
		async drop() {
			await release();
			await expect(page.locator('[data-sortable-overlay]')).toHaveCount(0);
			// The items land in 200ms: read them where they rest.
			await expect
				.poll(() => board.evaluate((node) => node.getAnimations({ subtree: true }).length))
				.toBe(0);
		}
	};
}

/**
 * Every card of every column of `board` but `carried`, as drawn: a card is in sight when it and
 * its ancestors are not see-through or hidden, it has a box, and that box lies in its column's.
 */
function cardsOutOfSight(board: Locator, carried: string | null) {
	return board.evaluate((node, carried) => {
		const faults: string[] = [];
		for (const column of node.querySelectorAll<HTMLElement>('[data-kanban-column]')) {
			if (column.closest('[data-sortable-overlay]')) continue;
			if (column.dataset.columnId === carried) continue;
			const tray = column.getBoundingClientRect();
			for (const card of column.querySelectorAll<HTMLElement>('[data-kanban-card]')) {
				if (card.dataset.dragKey === `card:${carried}`) continue;
				const name = `${card.dataset.dragKey} in ${column.dataset.columnId}`;
				const style = getComputedStyle(card);
				if (style.visibility !== 'visible' || style.display === 'none')
					faults.push(`${name}: hidden`);
				let opacity = 1;
				for (let at: Element | null = card; at && at !== node; at = at.parentElement) {
					opacity *= Number(getComputedStyle(at).opacity);
				}
				if (opacity === 0) faults.push(`${name}: see-through`);
				const rect = card.getBoundingClientRect();
				if (rect.width === 0 || rect.height === 0) faults.push(`${name}: no box`);
				const inside =
					rect.left >= tray.left - 1 &&
					rect.right <= tray.right + 1 &&
					rect.top >= tray.top - 1 &&
					rect.bottom <= tray.bottom + 1;
				if (!inside) faults.push(`${name}: out of its tray`);
			}
		}
		return faults;
	}, carried);
}

const columnOrder = (board: Locator) =>
	board
		.locator('[data-kanban-column]')
		.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-column-id')));

/**
 * Carries Tests by its header to the start of the board, its centre held past the board's leading
 * edge: on a phone the board scrolls back to Referred, which makes room with its cards. Mid-drag,
 * every other column keeps its cards.
 */
async function carryTestsFirst(page: Page, board: Locator, touch: boolean) {
	const referred = board.locator('[data-column-id="referred"]');
	const tests = board.locator('[data-column-id="tests"]');
	await show(board, tests);
	const hand = await pickUp(
		page,
		board,
		tests.locator('[data-kanban-column-header]'),
		tests,
		touch,
		// Near its end, so the finger stays on the screen while the column runs past its edge.
		0.85
	);
	const frame = await box(board);
	const carried = await box(tests);
	const row = await box(referred);
	// A drag scrolls by the part of what it carries that is in the viewport: that part's middle
	// goes into the board's leading edge, which on a phone holds the column's centre off screen.
	const edge = frame.x + 24;
	const x = edge - carried.width / 2 >= 0 ? edge : 2 * edge - carried.width / 2;
	await hand.centreAt({ x, y: row.y + row.height / 2 });
	await expect.poll(() => board.evaluate((node) => node.scrollLeft)).toBe(0);
	await expect(referred).toHaveAttribute('data-shifted', 'true');
	await expect(tests).toHaveAttribute('data-placeholder', 'true');
	expect(await cardsOutOfSight(board, 'tests')).toEqual([]);
	await hand.drop();
	expect(await cardsOutOfSight(board, null)).toEqual([]);
}

for (const touch of [false, true]) {
	test.describe(touch ? 'a drag by a finger' : 'a drag by a mouse', () => {
		if (touch) test.use(phone);

		test('a column carried on the docs demo leaves the cards of the others in sight', async ({
			page
		}) => {
			await page.goto('/docs/components/kanban');
			await page
				.locator('.doc-block[style*="content-visibility"]')
				.first()
				.waitFor({ state: 'attached' });
			const board = page
				.locator('[data-kanban-board]')
				.filter({ has: page.locator('[data-column-id="discharged"]') });
			await carryTestsFirst(page, board, touch);
			expect(await columnOrder(board)).toEqual(['tests', 'referred', 'treatment', 'discharged']);
		});

		test('a column carried on the lab board leaves the cards of the others in sight', async ({
			page
		}) => {
			await page.goto('/lab/drag');
			await page.locator('main[data-hydrated]').waitFor();
			const board = page.getByTestId('kanban').locator('[data-kanban-board]');
			await carryTestsFirst(page, board, touch);
			await expect(page.getByTestId('board-order')).toHaveText(
				'tests:diaz referred:rojas,gomez treatment: archive:vega'
			);
		});

		test('a card carried to another column leaves the other cards in sight', async ({ page }) => {
			await page.goto('/lab/drag');
			await page.locator('main[data-hydrated]').waitFor();
			const board = page.getByTestId('kanban').locator('[data-kanban-board]');
			const tests = board.locator('[data-column-id="tests"]');
			const card = board.locator('[data-drag-key="card:rojas"]');
			// Half a column along, so a phone shows the end of Referred and most of Tests.
			await show(board, 140);
			const hand = await pickUp(page, board, card, card, touch);

			// Under Laura Díaz, in Tests.
			const to = await box(tests);
			await hand.centreAt({ x: to.x + 60, y: to.y + to.height - 24 });
			await expect(tests).toHaveAttribute('data-drop-target', 'true');
			expect(await cardsOutOfSight(board, 'rojas')).toEqual([]);

			await hand.drop();
			await expect(page.getByTestId('board-order')).toHaveText(
				'referred:gomez tests:diaz,rojas treatment: archive:vega'
			);
			expect(await cardsOutOfSight(board, null)).toEqual([]);
		});
	});
}
