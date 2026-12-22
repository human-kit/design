import { expect, test, type Page } from '@playwright/test';

// The kit's look over the headless scheduler: its classes reach each view, and what sticks or
// gets cut reads right.

async function load(page: Page, query = '') {
	await page.goto(`/lab/scheduler${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

const event = (page: Page, name: RegExp) => page.getByRole('button', { name }).first();

test('the server sends the week with its events', async ({ request }) => {
	const html = await (await request.get('/lab/scheduler')).text();
	expect(html).toContain('Scan: Martina Sosa');
	expect(html).toContain('data-scheduler-time-grid');
});

test("a consumer's classes join the kit's", async ({ page }) => {
	await load(page);
	await expect(page.locator('.lab-title').first()).toHaveClass(/truncate/);
});

test('a very short event keeps a target and overlapping ones stand side by side', async ({
	page
}) => {
	await load(page);
	const short = (await event(page, /^Call the lab/).boundingBox())!;
	const long = (await event(page, /^Consultation/).boundingBox())!;
	expect(short.height).toBeGreaterThanOrEqual(18);
	expect(short.x).not.toBeCloseTo(long.x, 0);
});

test('a night cut at midnight squares the sides that go on', async ({ page }) => {
	await load(page);
	const night = page.getByRole('button', { name: /^Night shift/ });
	await expect(night.first()).toHaveCSS('border-bottom-left-radius', '0px');
	await expect(night.last()).toHaveCSS('border-top-left-radius', '0px');
});

test('the arrows move a picked up event', async ({ page }) => {
	await load(page);
	const meeting = event(page, /^Team meeting/);
	await meeting.focus();
	await page.keyboard.press('Space');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(event(page, /^Team meeting.*12:30/)).toBeVisible();
});

test('the month puts what does not fit behind a button that opens the day', async ({ page }) => {
	await load(page, '?view=month');
	await page.getByRole('button', { name: /more.*March 9/ }).click();
	await expect(page.locator('[data-scheduler-time-grid][data-view="day"]')).toBeVisible();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	for (const view of ['week', 'month', 'agenda']) await load(page, `?view=${view}`);
	expect(errors).toEqual([]);
});

test('on a phone the day title is short and the header keeps its height', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const heading = page.locator('[data-scheduler-heading]');
	const short = page.locator('[data-scheduler-short-heading]');
	const heights: number[] = [];
	for (const view of ['week', 'month', 'agenda', 'day']) {
		await load(page, `?view=${view}`);
		heights.push((await heading.locator('..').boundingBox())!.height);
	}
	expect(new Set(heights).size).toBe(1);
	await expect(short).toHaveText('Mon, Mar 9');
	await expect(short).toBeVisible();
	// The full date stays for a screen reader.
	await expect(heading).toContainText('Monday');
});

test('a narrow event cuts no word in the middle of a letter', async ({ page }) => {
	await load(page);
	const title = event(page, /^Consultation/).locator('.lab-title');
	await expect(title).toHaveCSS('text-overflow', 'ellipsis');
});
