import { expect, test, type Page } from '@playwright/test';

async function load(page: Page, query = '') {
	await page.goto(`/lab/gantt${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

const bar = (page: Page, name: RegExp) => page.locator('[data-gantt-bar]', { hasText: name });

test('the server sends the rows with their bars', async ({ request }) => {
	const html = await (await request.get('/lab/gantt')).text();
	expect(html).toContain('Floor plan');
	expect(html).toContain('data-gantt-bar');
});

test('a consumer’s classes join the kit’s', async ({ page }) => {
	await load(page);
	await expect(bar(page, /Floor plan/)).toHaveClass(/lab-bar/);
	await expect(page.locator('.lab-toggle').first()).toHaveClass(/size-5/);
	await expect(page.locator('.lab-title').first()).toHaveClass(/truncate/);
});

test('a group folds its tasks away', async ({ page }) => {
	await load(page);
	const floor = page.getByRole('rowheader', { name: 'Floor plan' });
	await expect(floor).toBeVisible();
	await page.getByRole('rowheader', { name: 'Plans' }).locator('[data-gantt-toggle]').click();
	await expect(floor).toHaveCount(0);
});

test('a milestone is a square and a late line is marked', async ({ page }) => {
	await load(page);
	const milestone = page.locator('[data-gantt-bar][data-milestone]');
	const box = (await milestone.boundingBox())!;
	expect(box.width).toBeCloseTo(box.height, 0);
	await expect(page.locator('[data-gantt-link][data-broken]')).toHaveCount(1);
});

test('the arrows move a picked up task', async ({ page }) => {
	await load(page);
	const task = bar(page, /Floor plan/);
	const before = (await task.boundingBox())!.x;
	await task.focus();
	await page.keyboard.press('Space');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect.poll(async () => (await task.boundingBox())!.x).toBeGreaterThan(before);
});

test('shared rows grow where two bookings overlap', async ({ page }) => {
	await load(page, '?rows');
	const height = async (name: string) =>
		(await page.getByRole('row', { name }).boundingBox())!.height;
	expect(await height('Operating room')).toBeGreaterThan(await height('Ultrasound'));
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	expect(errors).toEqual([]);
});
