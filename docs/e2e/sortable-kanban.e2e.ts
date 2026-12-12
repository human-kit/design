import { expect, test, type Locator, type Page } from '@playwright/test';

// Sortable and Kanban on the styled parts: a move by a pointer drag, by the keyboard and from the
// menu of moves, read off the order the lab page prints. The primitive's own tests cover its
// rules; these check that the styled parts keep them working (the copy under the pointer, the
// grip, the menu) and that the rows keep the kit's heights in both densities.

async function load(page: Page) {
	await page.goto('/lab/drag');
	await page.locator('main[data-hydrated]').waitFor();
}

const listOrder = (page: Page) => page.getByTestId('list-order');
const boardOrder = (page: Page) => page.getByTestId('board-order');

/**
 * Presses on `from`, passes the drag threshold, and moves over the top of `to`, at `alongX` of its
 * width. It returns the release.
 */
async function drag(page: Page, from: Locator, to: Locator, offsetY = 6, alongX = 0.5) {
	const start = await from.boundingBox();
	const end = await to.boundingBox();
	if (!start || !end) throw new Error('Nothing to drag');
	await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
	await page.mouse.down();
	await page.mouse.move(start.x + start.width / 2 + 8, start.y + start.height / 2 + 8, {
		steps: 4
	});
	await page.mouse.move(end.x + end.width * alongX, end.y + offsetY, { steps: 12 });
	return async () => {
		await page.mouse.up();
	};
}

test.describe('Sortable', () => {
	test('a pointer drag by the grip moves a row to another list', async ({ page }) => {
		await load(page);
		const sortable = page.getByTestId('sortable');
		const drop = await drag(
			page,
			sortable.getByRole('button', { name: 'Move Ana Ramírez' }),
			sortable.getByRole('list', { name: 'In consultation' })
		);
		// While it is carried, a raised copy follows the pointer and the list it goes to lights up.
		const overlay = page.locator('[data-sortable-overlay] [data-lifted]');
		await expect(overlay).toHaveCount(1);
		await expect(overlay).toContainText('Ana Ramírez');
		await expect(sortable.getByRole('list', { name: 'In consultation' })).toHaveAttribute(
			'data-receiving',
			'true'
		);
		await drop();
		await expect(listOrder(page)).toHaveText('waiting:ortega,castro consult:ramirez,pena done:');
		await expect(page.locator('[data-sortable-overlay]')).toHaveCount(0);
	});

	test('the keyboard picks a row up, moves it and drops it', async ({ page }) => {
		await load(page);
		const sortable = page.getByTestId('sortable');
		const handle = sortable.getByRole('button', { name: 'Move Ana Ramírez' });
		await handle.focus();
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Space');
		await expect(listOrder(page)).toHaveText('waiting:ortega,castro,ramirez consult:pena done:');
		// The grip keeps the focus after the move.
		await expect(sortable.getByRole('button', { name: 'Move Ana Ramírez' })).toBeFocused();
	});

	test('Escape puts a row picked up by the keyboard back', async ({ page }) => {
		await load(page);
		const sortable = page.getByTestId('sortable');
		await sortable.getByRole('button', { name: 'Move Luis Ortega' }).focus();
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowUp');
		await page.keyboard.press('Escape');
		await expect(listOrder(page)).toHaveText('waiting:ramirez,ortega,castro consult:pena done:');
	});

	test('the menu of moves moves a row within its list and to another one', async ({ page }) => {
		await load(page);
		const sortable = page.getByTestId('sortable');
		await sortable.getByRole('button', { name: 'Move options for Marta Castro' }).click();
		const menu = page.getByRole('menu');
		await expect(menu.getByRole('menuitem', { name: 'Move down' })).toHaveAttribute(
			'aria-disabled',
			'true'
		);
		await menu.getByRole('menuitem', { name: 'Move to top' }).click();
		await expect(listOrder(page)).toHaveText('waiting:castro,ramirez,ortega consult:pena done:');

		await sortable.getByRole('button', { name: 'Move options for Marta Castro' }).click();
		await page.getByRole('menu').getByRole('menuitem', { name: 'Move to Seen' }).click();
		await expect(listOrder(page)).toHaveText('waiting:ramirez,ortega consult:pena done:castro');
	});

	test('an empty list says so, and stops once a row lands in it', async ({ page }) => {
		await load(page);
		const seen = page.getByTestId('sortable').getByRole('list', { name: 'Seen' });
		await expect(seen.getByText('Nothing here')).toBeVisible();
		await page
			.getByTestId('sortable')
			.getByRole('button', { name: 'Move options for Julián Peña' })
			.click();
		await page.getByRole('menu').getByRole('menuitem', { name: 'Move to Seen' }).click();
		await expect(seen.getByText('Nothing here')).toBeHidden();
	});
});

test.describe('Kanban', () => {
	test('a pointer drag moves a card to another column', async ({ page }) => {
		await load(page);
		const kanban = page.getByTestId('kanban');
		const drop = await drag(
			page,
			kanban.getByRole('listitem').filter({ hasText: 'Pedro Gómez' }).last(),
			kanban.getByRole('list', { name: 'Treatment' })
		);
		await expect(page.locator('[data-sortable-overlay] [data-lifted]')).toContainText(
			'Pedro Gómez'
		);
		await drop();
		await expect(boardOrder(page)).toHaveText(
			'referred:rojas tests:diaz treatment:gomez archive:vega'
		);
	});

	test('a column moves by its header, with the pointer and the keyboard', async ({ page }) => {
		await load(page);
		const kanban = page.getByTestId('kanban');
		const tests = kanban.getByRole('button', { name: 'Move Tests' });
		const treatment = kanban.getByRole('button', { name: 'Move Treatment' });
		// Past the middle of the next column: the dragged one's centre has to cross it.
		const drop = await drag(page, tests, treatment, 6, 0.9);
		await drop();
		await expect(boardOrder(page)).toHaveText(
			'referred:rojas,gomez treatment: tests:diaz archive:vega'
		);

		await kanban.getByRole('button', { name: 'Move Tests' }).focus();
		await page.keyboard.press('Enter');
		await page.keyboard.press('ArrowLeft');
		await page.keyboard.press('Enter');
		await expect(boardOrder(page)).toHaveText(
			'referred:rojas,gomez tests:diaz treatment: archive:vega'
		);
	});

	test('the keyboard moves a card across columns', async ({ page }) => {
		await load(page);
		const card = page.getByTestId('kanban').getByRole('listitem').filter({ hasText: 'Laura Díaz' });
		await card.last().focus();
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Space');
		await expect(boardOrder(page)).toHaveText(
			'referred:rojas,gomez tests: treatment:diaz archive:vega'
		);
	});

	test('the menu of moves respects a full and a locked column', async ({ page }) => {
		await load(page);
		const kanban = page.getByTestId('kanban');
		await kanban.getByRole('button', { name: 'Move options for Sofía Rojas' }).click();
		const menu = page.getByRole('menu');
		// "Archive" is locked: it is not a place to go.
		await expect(menu.getByRole('menuitem', { name: 'Move to Archive' })).toHaveCount(0);
		await menu.getByRole('menuitem', { name: 'Move to Tests' }).click();
		await expect(boardOrder(page)).toHaveText(
			'referred:gomez tests:diaz,rojas treatment: archive:vega'
		);
		// Tests now holds its two cards: the count turns to the warning tone and the move is off.
		await expect(kanban.locator('[data-column-id="tests"]')).toHaveAttribute('data-full', 'true');
		await kanban.getByRole('button', { name: 'Move options for Pedro Gómez' }).click();
		await expect(
			page.getByRole('menu').getByRole('menuitem', { name: 'Move to Tests' })
		).toHaveAttribute('aria-disabled', 'true');
	});
});

for (const touch of [false, true]) {
	test.describe(touch ? 'under touch' : 'under a pointer', () => {
		test.use(
			touch ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } } : {}
		);

		test('a row is on the kit scale, and a column header a section row', async ({ page }) => {
			await load(page);
			const row = page.getByTestId('sortable').getByRole('listitem').first();
			const header = page.getByTestId('kanban').getByRole('button', { name: 'Move Referred' });
			const height = (locator: Locator) =>
				locator.evaluate((node) => Math.round(node.getBoundingClientRect().height));
			expect(await height(row)).toBe(touch ? 36 : 24);
			expect(await height(header)).toBe(touch ? 40 : 32);
		});
	});
}
