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

test.describe('under a finger', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	async function finger(page: Page) {
		const cdp = await page.context().newCDPSession(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number) =>
			cdp.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: x === undefined ? [] : [{ x, y: y! }]
			});
		return {
			send,
			async drag(from: [number, number], by: [number, number], hold = 0) {
				await send('touchStart', ...from);
				await page.waitForTimeout(hold);
				for (let step = 1; step <= 8; step++) {
					await send('touchMove', from[0] + (by[0] * step) / 8, from[1] + (by[1] * step) / 8);
					await page.waitForTimeout(16);
				}
				await send('touchEnd');
			}
		};
	}

	const strip = (page: Page) => page.locator('[data-scheduler-strip] [aria-pressed="true"]');
	const own = (page: Page, name: RegExp) =>
		page.locator('[data-scheduler-host] [data-scheduler-event]:not([data-scheduler-peek] *)', {
			hasText: name
		});

	test('a swipe turns the day, and one that goes back stays', async ({ page }) => {
		await load(page, '?view=day');
		const heading = page.locator('[data-scheduler-short-heading]');
		// The hours settle their scroll after the events are drawn.
		await own(page, /Consultation/).waitFor();
		await page.waitForTimeout(400);
		const { drag } = await finger(page);
		await drag([320, 500], [-240, 0]);
		await expect(heading).toHaveText('Tue, Mar 10');
		await page.waitForTimeout(500);
		await drag([80, 500], [40, 0], 300);
		await page.waitForTimeout(500);
		await expect(heading).toHaveText('Tue, Mar 10');
	});

	test('a tap on a day of the month opens it', async ({ page }) => {
		await load(page, '?view=month');
		await page.locator('[data-scheduler-day="2026-03-18"]').first().tap();
		await expect(page.locator('[data-scheduler-short-heading]')).toHaveText('Wed, Mar 18');
		await expect(page.locator('[data-scheduler-leaving]')).toHaveCount(0);
	});

	test('the strip picks a day of the week', async ({ page }) => {
		await load(page, '?view=day');
		await page.locator('[data-scheduler-strip] button').nth(3).tap();
		await expect(page.locator('[data-scheduler-short-heading]')).toHaveText('Thu, Mar 12');
		await expect(strip(page)).toContainText('12');
	});

	test('a tap on an event opens its sheet', async ({ page }) => {
		await load(page, '?view=day&detail');
		await own(page, /Consultation/).tap();
		const dialog = page.getByRole('dialog');
		await expect(dialog).toContainText('Consultation');
		await dialog.getByRole('button', { name: 'Done' }).tap();
		await expect(dialog).toBeHidden();
	});

	test('holding an overlapped event lifts it, moves it and sets it down', async ({ page }) => {
		await load(page, '?view=day&detail');
		const meeting = own(page, /Consultation/);
		const box = (await meeting.boundingBox())!;
		const { drag } = await finger(page);
		await drag([box.x + 60, box.y + 12], [0, 44], 500);
		await expect(page.locator('[data-scheduler-lifted]')).toHaveCount(0);
		await expect(meeting).not.toContainText('10:00');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});
});

test('a click on an event opens a popover beside it', async ({ page }) => {
	await load(page, '?detail');
	const meeting = event(page, /^Team meeting/);
	const from = (await meeting.boundingBox())!;
	await meeting.click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toContainText('Team meeting');
	const at = (await dialog.boundingBox())!;
	expect(at.x >= from.x + from.width - 1 || at.x + at.width <= from.x + 1).toBe(true);
});

test('a change of view leaves nothing of the last one behind', async ({ page }) => {
	await load(page);
	await page.locator('[data-scheduler-column-header="2026-03-11"] button').click();
	await expect(page.locator('[data-scheduler-time-grid][data-view="day"]')).toBeVisible();
	await expect(page.locator('[data-scheduler-leaving]')).toHaveCount(0);
});
