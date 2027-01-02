import { expect, test, type Page } from '@playwright/test';

// A table on a phone: wider than its frame it says so and keeps the row's name in view; stacked, it
// draws each row as a card and is still a table.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const grid = (page: Page, name: string) => page.getByRole('grid', { name, exact: true });

async function open(page: Page) {
	await page.goto('/docs/components/table', { waitUntil: 'networkidle' });
}

test('a wide table fades at the end while there is more, and keeps the name', async ({ page }) => {
	await open(page);
	const table = grid(page, 'Embryo transfers');
	await table.scrollIntoViewIfNeeded();
	const frame = page.locator('[data-table-frame]').filter({ has: table });
	const name = table.getByRole('rowheader').first();
	await expect(frame).toHaveAttribute('data-more-end', '');
	await expect(frame.locator('[data-table-more]')).toHaveCSS('opacity', '1');
	const edge = async () => (await name.boundingBox())!.x - (await frame.boundingBox())!.x;
	await frame.evaluate((node) => (node.scrollLeft = node.scrollWidth));
	await expect(frame).not.toHaveAttribute('data-more-end');
	await expect(frame).toHaveAttribute('data-more-start', '');
	await expect.poll(edge).toBeLessThan(1);
	await expect(frame.locator('[data-table-more]')).toHaveCSS('opacity', '0');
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

test('a stacked table draws cards, and is still read as a table', async ({ page }) => {
	await open(page);
	const table = grid(page, 'Cycles this week');
	await table.scrollIntoViewIfNeeded();
	await expect(table).toHaveCSS('display', 'block');
	expect(await table.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
	const row = table.getByRole('row').nth(1);
	await expect(row.getByRole('rowheader')).toHaveCSS('order', '-1');
	await expect(row.getByRole('gridcell').nth(1)).toHaveAttribute('data-label', 'Doctor');
	// The names that sort stay, and sort.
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
