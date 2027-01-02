import { expect, test, type Locator, type Page } from '@playwright/test';

// A table on a phone: wider than its frame it blurs where it goes on and keeps the row's name in
// view; stacked, it draws each row as a block of one list and is still a table.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const grid = (page: Page, name: string) => page.getByRole('grid', { name, exact: true });

async function open(page: Page) {
	await page.goto('/docs/components/table', { waitUntil: 'networkidle' });
}

/** How much of an edge's wash is drawn. */
const shown = (edge: Locator) =>
	edge.locator('[data-wash]').evaluate((node) => {
		const css = getComputedStyle(node);
		return css.visibility === 'hidden' ? 0 : Number(css.opacity);
	});

test('a wide table blurs at the side where it goes on, and keeps the name', async ({ page }) => {
	await open(page);
	const table = grid(page, 'Embryo transfers');
	await table.scrollIntoViewIfNeeded();
	const frame = page.locator('[data-table-frame]').filter({ has: table });
	const name = table.getByRole('rowheader').first();
	const left = frame.locator('[data-scroll-edge="left"]');
	const right = frame.locator('[data-scroll-edge="right"]');
	await expect.poll(() => shown(left)).toBe(0);
	await expect.poll(() => shown(right)).toBe(1);
	const edge = async () => (await name.boundingBox())!.x - (await frame.boundingBox())!.x;
	await frame.evaluate((node) => (node.scrollLeft = node.scrollWidth));
	await expect.poll(() => shown(left)).toBe(1);
	await expect.poll(() => shown(right)).toBe(0);
	await expect.poll(edge).toBeLessThan(1);
});

test('no word is cut unless the app asks, and no column is squeezed to do it', async ({ page }) => {
	await open(page);
	const cut = () =>
		page.locator('[data-table-frame] :is(th, td)').evaluateAll((cells) =>
			cells
				.filter((cell) => {
					const css = getComputedStyle(cell);
					return (
						// A stacked table keeps its names that do not sort in a 1px box, unseen.
						cell.clientWidth > 1 &&
						!cell.matches('.truncate, :has(.truncate)') &&
						css.overflowX !== 'visible' &&
						cell.scrollWidth > cell.clientWidth + 1
					);
				})
				.map((cell) => cell.textContent?.trim())
		);
	await expect.poll(cut).toEqual([]);
});

test('a row a thumb presses is 44px, and so is what its checkbox takes', async ({ page }) => {
	await open(page);
	const table = grid(page, 'Embryos to thaw');
	await table.scrollIntoViewIfNeeded();
	const row = table.getByRole('row').nth(1);
	expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
	const box = row.getByRole('checkbox');
	// Clear of the docs' own bar at the top.
	await box.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	const missed = await box.evaluate((node) => {
		const { x, y, width, height } = node.getBoundingClientRect();
		const [cx, cy] = [x + width / 2, y + height / 2];
		return [
			[-21, 0],
			[21, 0],
			[0, -21],
			[0, 21]
		].filter(([dx, dy]) => !node.contains(document.elementFromPoint(cx + dx, cy + dy))).length;
	});
	expect(missed).toBe(0);
});

test('a pinned checkbox and a column pinned at the end give way on a phone', async ({ page }) => {
	await open(page);
	const embryos = grid(page, 'Embryo grading');
	await embryos.scrollIntoViewIfNeeded();
	await expect(embryos.getByRole('columnheader', { name: 'Outcome' })).toHaveCSS(
		'position',
		'static'
	);
	const patients = grid(page, 'Patients in treatment');
	await patients.scrollIntoViewIfNeeded();
	const frame = page.locator('[data-table-frame]').filter({ has: patients });
	await frame.evaluate((node) => (node.scrollLeft = node.scrollWidth));
	const name = patients.getByRole('rowheader').first();
	await expect
		.poll(async () => (await name.boundingBox())!.x - (await frame.boundingBox())!.x)
		.toBeLessThan(1);
});

test('a stacked table draws one list, and is still read as a table', async ({ page }) => {
	await open(page);
	const table = grid(page, 'Cycles this week');
	await table.scrollIntoViewIfNeeded();
	await expect(table).toHaveCSS('display', 'block');
	expect(await table.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
	const row = table.getByRole('row').nth(1);
	await expect(row.getByRole('rowheader')).toHaveCSS('order', '-1');
	await expect(row.getByRole('gridcell').nth(1)).toHaveAttribute('data-label', 'Doctor');
	// A block is no table to some browsers unless each part says what it is.
	expect(
		await table.evaluate(
			(node) => node.querySelectorAll(':is(thead, tbody, tr, th, td):not([role])').length
		)
	).toBe(0);
	const session = await page.context().newCDPSession(page);
	const { nodes } = await session.send('Accessibility.getFullAXTree');
	const byId = new Map(nodes.map((node) => [node.nodeId, node]));
	const roles: Record<string, number> = {};
	const count = (node: (typeof nodes)[number]) => {
		if (!node.ignored) roles[node.role!.value] = (roles[node.role!.value] ?? 0) + 1;
		for (const id of node.childIds ?? []) if (byId.has(id)) count(byId.get(id)!);
	};
	count(
		nodes.find((node) => node.role?.value === 'grid' && node.name?.value === 'Cycles this week')!
	);
	expect(roles).toMatchObject({
		grid: 1,
		rowgroup: 2,
		row: 4,
		columnheader: 5,
		rowheader: 3,
		gridcell: 12
	});
	// The names that sort stay, say what they are, and sort.
	expect(
		await table.locator('thead tr').evaluate((node) => getComputedStyle(node, '::before').content)
	).toContain('Sort by');
	await table.getByRole('button', { name: 'Doctor' }).tap();
	await expect(table.getByRole('columnheader', { name: 'Doctor' })).toHaveAttribute(
		'aria-sort',
		'ascending'
	);
});

test.describe('wide', () => {
	test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false });

	test('a narrow-stacked table keeps its columns where there is room', async ({ page }) => {
		await open(page);
		const table = grid(page, 'Cycles this week');
		await table.scrollIntoViewIfNeeded();
		await expect(table).toHaveCSS('display', 'table');
	});
});
