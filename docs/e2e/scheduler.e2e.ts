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

	test('the month shows dots, lists the day tapped and opens it on a second tap', async ({
		page
	}) => {
		await load(page, '?view=month');
		const day = page.locator('[data-scheduler-day="2026-03-10"]').first();
		await expect(day.locator('[data-scheduler-dots] > *').first()).toBeVisible();
		await expect(day.locator('[data-scheduler-event]').first()).toBeHidden();
		const list = page.locator('[data-scheduler-day-list]');
		await day.tap();
		await expect(list).toHaveAttribute('data-scheduler-day-list', '2026-03-10');
		await expect(list.locator('[data-scheduler-event]').first()).toBeVisible();
		await expect(page.locator('[data-scheduler-month-grid]').first()).toBeVisible();
		await day.tap();
		await expect(page.locator('[data-scheduler-short-heading]')).toHaveText('Tue, Mar 10');
		await expect(page.locator('[data-scheduler-leaving]')).toHaveCount(0);
	});

	test('the week is three days, and a swipe takes the next three', async ({ page }) => {
		await load(page, '?view=week');
		const headers = page.locator('[data-scheduler-column-header]:not([data-scheduler-peek] *)');
		await expect(headers).toHaveCount(3);
		const first = await headers.first().getAttribute('data-scheduler-column-header');
		await own(page, /Consultation/).waitFor();
		await page.waitForTimeout(400);
		const { drag } = await finger(page);
		await drag([330, 500], [-240, 0]);
		await expect(headers.first()).not.toHaveAttribute('data-scheduler-column-header', first!);
		// The tap right after a swipe is heard.
		await page.waitForTimeout(500);
		const second = await headers.first().getAttribute('data-scheduler-column-header');
		await page.getByRole('button', { name: 'Today' }).tap();
		await expect(headers.first()).not.toHaveAttribute('data-scheduler-column-header', second!);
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
		// It is marked where it is, under what overlaps it.
		const selected = page.locator('[data-scheduler-event][data-selected]');
		await expect(selected).toHaveCount(1);
		// Polled: the press raises it until the finger's state is gone.
		await expect
			.poll(() => selected.evaluate((node) => Number(getComputedStyle(node).zIndex)))
			.toBeLessThan(10);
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

	test('a held event shows its grips, and one pulls its end', async ({ page }) => {
		await load(page, '?view=day');
		const meeting = own(page, /Consultation/);
		await meeting.scrollIntoViewIfNeeded();
		await page.waitForTimeout(400);
		const box = (await meeting.boundingBox())!;
		const { drag } = await finger(page);
		await drag([box.x + 60, box.y + box.height / 2], [0, 0], 500);
		const end = meeting.locator('[data-scheduler-resize="end"]');
		await expect(end).toHaveCSS('opacity', '1');
		// The handle reaches past the block, and is not cut there.
		const grip = (await end.boundingBox())!;
		expect(grip.y + grip.height).toBeGreaterThan(box.y + box.height);
		await drag([grip.x + grip.width / 2, grip.y + grip.height - 3], [0, 44], 60);
		await expect
			.poll(async () => (await meeting.boundingBox())!.height)
			.toBeGreaterThan(box.height);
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

test('a zoom turned round half way ends clean', async ({ page }) => {
	await page.goto('/lab/new/scheduler?view=month');
	await page.locator('main[data-hydrated]').waitFor();
	await page.locator('[data-scheduler-day][data-today] [data-scheduler-day-label]').first().click();
	await page.waitForTimeout(80);
	await page.locator('button', { hasText: /^Month$/ }).click();
	await expect(page.locator('[data-scheduler-month-grid]').first()).toBeVisible();
	await expect(page.locator('[data-scheduler-leaving]')).toHaveCount(0);
	const host = page.locator('[data-scheduler-host]').first();
	await expect(host).toHaveCSS('transform', 'none');
	await expect(host).toHaveCSS('clip-path', 'none');
});

test('the plan of the server’s day is never seen to jump to today', async ({ browser }) => {
	for (const script of [false, true]) {
		const context = await browser.newContext({ javaScriptEnabled: script });
		const page = await context.newPage();
		// With script on but not here yet, as on a slow line.
		await page.route('**/*', (route) =>
			route.request().resourceType() === 'script' ? route.abort() : route.continue()
		);
		await page.goto('/docs/components/scheduler', { waitUntil: 'domcontentloaded' });
		const root = page.locator('.doc-block').first().locator('[data-scheduler-root]');
		await root.scrollIntoViewIfNeeded();
		const held = root.locator('> *').first();
		// Its room is kept either way; only without script is the day it was drawn for read.
		expect((await root.boundingBox())!.height).toBeGreaterThan(200);
		await expect(held).toHaveCSS('visibility', script ? 'hidden' : 'visible');
		await context.close();
	}
});
