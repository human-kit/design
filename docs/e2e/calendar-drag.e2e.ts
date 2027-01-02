import { expect, test, type Locator, type Page } from '@playwright/test';

// Months and ranges under a pointer. A finger draws the month about with its neighbour beside it,
// and the ends of a chosen range are dragged, by a finger or the mouse. Neither moved anything
// before the finger lifted: the month turned at the release, and a range could only be picked over.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page) {
	await page.goto('/lab/calendar-drag');
	await page.locator('main[data-hydrated]').waitFor();
}

const reported = async (page: Page) =>
	(await page.getByTestId('reported').textContent())!.split(' ').filter(Boolean);
const grid = (scope: Locator) => scope.locator('table[role="grid"]:not([data-calendar-copy])');
const copies = (scope: Locator) => scope.locator('[data-calendar-copy]');
const day = (scope: Locator, date: string) =>
	scope.locator(`[data-calendar-grid] [role="button"][data-date="${date}"]`);
const offset = (scope: Locator) =>
	grid(scope)
		.first()
		.locator('tbody')
		.evaluate((body) => parseFloat(body.style.translate || '0'));

type Point = { x: number; y: number };

async function center(locator: Locator): Promise<Point> {
	await locator.scrollIntoViewIfNeeded();
	const box = (await locator.boundingBox())!;
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** A finger, with the browser's own touch handling: down at `from`, then wherever it is taken. */
async function finger(page: Page, from: Point) {
	const session = await page.context().newCDPSession(page);
	const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) =>
		session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
	let at = from;
	await touch('touchStart', from);
	return {
		async to(point: Point, steps = 8, pace = 16) {
			for (let step = 1; step <= steps; step++) {
				await page.waitForTimeout(pace);
				await touch('touchMove', {
					x: at.x + ((point.x - at.x) * step) / steps,
					y: at.y + ((point.y - at.y) * step) / steps
				});
			}
			at = point;
		},
		async lift() {
			await touch('touchEnd');
			await session.detach();
		}
	};
}

/** A finger that rests before it lifts, so that only how far it went counts. */
async function swipe(page: Page, from: Point, dx: number) {
	const hand = await finger(page, from);
	await hand.to({ x: from.x + dx, y: from.y });
	await page.waitForTimeout(150);
	await hand.lift();
}

test.describe('a month under a finger', () => {
	test.use(phone);

	const march = async (page: Page) => {
		await load(page);
		const calendar = page.getByTestId('bounded');
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');
		return { calendar, from: await center(day(calendar, '2027-03-18')) };
	};

	test('follows it with the next month beside it, and turns', async ({ page }) => {
		const { calendar, from } = await march(page);
		const width = (await calendar.locator('[data-calendar-month]').boundingBox())!.width;
		const hand = await finger(page, from);
		await hand.to({ x: from.x - 150, y: from.y });
		// The first pixels tell a swipe from a tap.
		await expect.poll(() => offset(calendar)).toBeCloseTo(-142, 0);
		await expect(copies(calendar)).toHaveCount(1);
		const beside = await copies(calendar).evaluate((table) => parseFloat(table.style.translate));
		expect(beside).toBeCloseTo(-142 + width + 16, 0);
		await expect(copies(calendar)).toContainText('30');
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');

		// Every move after the first writes the style of what moves, the days and their copy beside
		// them, and nothing else. The press that the touch began lets go of its day a while later.
		await page.waitForTimeout(600);
		await calendar.evaluate((root) => {
			const seen: string[] = [];
			(window as unknown as { seen: string[] }).seen = seen;
			new MutationObserver((records) => {
				for (const record of records) {
					const target = record.target as Element;
					seen.push(`${record.type}:${record.attributeName}:${target.tagName}`);
				}
			}).observe(root, { subtree: true, attributes: true, childList: true, characterData: true });
		});
		await hand.to({ x: from.x - 170, y: from.y }, 5);
		const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
		expect([...new Set(seen)].sort()).toEqual(['attributes:style:TABLE', 'attributes:style:TBODY']);

		await page.waitForTimeout(150);
		await hand.lift();
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
		await expect(copies(calendar)).toHaveCount(0);
		await expect.poll(() => offset(calendar)).toBe(0);
		expect(await reported(page)).toEqual([]);
	});

	test('turns back from a short swipe, and goes on a flick', async ({ page }) => {
		const { calendar, from } = await march(page);
		await swipe(page, from, -60);
		await expect(copies(calendar)).toHaveCount(0);
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');

		const hand = await finger(page, from);
		await hand.to({ x: from.x + 90, y: from.y }, 3, 0);
		await hand.lift();
		await expect(grid(calendar)).toHaveAccessibleName('February 2027');
		await expect(copies(calendar)).toHaveCount(0);
	});

	test('gives like rubber past the last month', async ({ page }) => {
		const { calendar, from } = await march(page);
		await swipe(page, from, -220);
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
		await expect(copies(calendar)).toHaveCount(0);

		const hand = await finger(page, await center(day(calendar, '2027-04-14')));
		await hand.to({ x: from.x - 220, y: from.y });
		const given = await offset(calendar);
		expect(given).toBeLessThan(0);
		expect(given).toBeGreaterThan(-120);
		await expect(copies(calendar)).toHaveCount(0);
		await hand.lift();
		await expect.poll(() => offset(calendar)).toBe(0);
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
	});

	test('goes a month further with each flick, the ones that catch it on its way too', async ({
		page
	}) => {
		await load(page);
		const calendar = page.getByTestId('range');
		const from = await center(day(calendar, '2027-03-24'));
		const session = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
			session.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: x === undefined ? [] : [{ x, y: from.y }]
			});
		// Sent without waiting for each answer: a round trip a move would make a flick a slow drag.
		for (let flick = 0; flick < 3; flick++) {
			const sent = [touch('touchStart', from.x + 30)];
			for (const x of [10, -10, -30]) {
				await page.waitForTimeout(8);
				sent.push(touch('touchMove', from.x + x));
			}
			sent.push(touch('touchEnd'));
			await Promise.all(sent);
			await page.waitForTimeout(60);
		}
		await expect(grid(calendar)).toHaveAccessibleName('June 2027');
		await expect(copies(calendar)).toHaveCount(0);
		await expect.poll(() => offset(calendar)).toBe(0);
	});

	test('draws the whole of a month with a week more, and makes room for it', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');
		// April 2027 has five weeks from a Monday, May six.
		await calendar.getByRole('button', { name: 'Next month' }).tap();
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
		const box = calendar.getByRole('group').first();
		const height = async () => Math.round((await box.boundingBox())!.height);
		// The height of April's five weeks, once the step from March has eased.
		await page.waitForTimeout(500);
		const before = await height();
		const from = await center(day(calendar, '2027-04-14'));

		const hand = await finger(page, from);
		await hand.to({ x: from.x - 60, y: from.y });
		await expect.poll(height).toBeGreaterThan(before + 20);
		await expect(copies(calendar).getByText('31', { exact: true })).toBeVisible();
		await page.waitForTimeout(150);
		await hand.lift();
		// Turned back: the box too.
		await expect.poll(height).toBe(before);
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
	});

	test('keeps the popover of a date picker where it is as it turns to six weeks', async ({
		page
	}) => {
		await load(page);
		await page.getByRole('button', { name: 'Choose a date' }).first().tap();
		const panel = page.getByRole('dialog');
		await expect(grid(panel)).toHaveAccessibleName('March 2027');
		await panel.getByRole('button', { name: 'Next month' }).tap();
		await expect(grid(panel)).toHaveAccessibleName('April 2027');
		await page.waitForTimeout(700);
		const before = await panel.boundingBox();
		await swipe(page, await center(day(panel, '2027-04-14')), -200);
		await expect(grid(panel)).toHaveAccessibleName('May 2027');
		await page.waitForTimeout(400);
		expect(await panel.boundingBox()).toEqual(before);
	});

	test('leaves a tap that wavers to be a tap', async ({ page }) => {
		const { calendar, from } = await march(page);
		const hand = await finger(page, from);
		await hand.to({ x: from.x + 6, y: from.y }, 2);
		await hand.lift();
		await expect(day(calendar, '2027-03-18')).toHaveAttribute('data-selected');
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');
	});

	for (const [index, form] of ['popover', 'sheet', 'dialog'].entries()) {
		test(`follows it in the ${form} of a date picker`, async ({ page }) => {
			await load(page);
			await page.getByRole('button', { name: 'Choose a date' }).nth(index).tap();
			const panel = page.getByRole('dialog').last();
			await expect(grid(panel)).toHaveAccessibleName('March 2027');
			// At rest: the panel comes in, and a finger is taken where the days end up.
			await page.waitForTimeout(700);
			const from = await center(day(panel, '2027-03-18'));
			const hand = await finger(page, from);
			await hand.to({ x: from.x - 160, y: from.y + 20 });
			expect(await offset(panel)).toBeLessThan(-100);
			await hand.lift();
			await expect(grid(panel)).toHaveAccessibleName('April 2027');
			await expect(panel).toBeVisible();
		});
	}

	test('follows it with reduced motion too, and lands at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const { calendar, from } = await march(page);
		const hand = await finger(page, from);
		await hand.to({ x: from.x - 180, y: from.y });
		expect(await offset(calendar)).toBeLessThan(-100);
		await page.waitForTimeout(150);
		await hand.lift();
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
		await expect(copies(calendar)).toHaveCount(0);
	});
});

const chosen = async (scope: Locator) => {
	const date = (end: string) =>
		scope
			.locator(`[role="button"][data-range-${end}]:not([data-outside-month])`)
			.getAttribute('data-date');
	return [await date('start'), await date('end')];
};
const range = (name: string, start: string, end: string) =>
	`${name}:${JSON.stringify({ start: `2027-03-${start}`, end: `2027-03-${end}` })}`;

test.describe('the ends of a range under a finger', () => {
	test.use(phone);

	async function drag(page: Page, scope: Locator, from: string, to: string) {
		const start = await center(day(scope, `2027-03-${from}`));
		const end = await center(day(scope, `2027-03-${to}`));
		const hand = await finger(page, start);
		await hand.to(end);
		await hand.lift();
	}

	test('go day by day, past one another, and report once', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');

		const from = await center(day(calendar, '2027-03-12'));
		const hand = await finger(page, from);
		await hand.to(await center(day(calendar, '2027-03-16')));
		// Under the finger the range is already there, and nothing is reported yet.
		await expect.poll(() => chosen(calendar)).toEqual(['2027-03-09', '2027-03-16']);
		expect(await reported(page)).toEqual([]);
		// The 18th cannot be had, and a range goes no further than the day before it.
		await hand.to(await center(day(calendar, '2027-03-24')));
		await hand.lift();
		await expect.poll(() => reported(page)).toEqual([range('range', '09', '17')]);

		await drag(page, calendar, '17', '02');
		await expect.poll(() => chosen(calendar)).toEqual(['2027-03-02', '2027-03-09']);
		expect(await reported(page)).toHaveLength(2);
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');
	});

	test('report nothing when they come back to their day', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');
		const from = await center(day(calendar, '2027-03-12'));
		const hand = await finger(page, from);
		await hand.to(await center(day(calendar, '2027-03-16')));
		await hand.to(from);
		await hand.lift();
		await expect.poll(() => chosen(calendar)).toEqual(['2027-03-09', '2027-03-12']);
		expect(await reported(page)).toEqual([]);
	});

	test('leave the other days to the month', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');
		await swipe(page, await center(day(calendar, '2027-03-24')), -200);
		await expect(grid(calendar)).toHaveAccessibleName('April 2027');
		expect(await reported(page)).toEqual([]);
	});

	for (const form of ['popover', 'sheet', 'dialog']) {
		test(`are dragged in a ${form}, which stays until Done`, async ({ page }) => {
			await load(page);
			await page
				.getByRole('group', { name: `Stay ${form}` })
				.getByRole('button', { name: 'Choose dates' })
				.tap();
			const panel = page.getByRole('dialog').last();
			await expect(grid(panel)).toBeVisible();
			await page.waitForTimeout(700);
			const before = (await panel.boundingBox())!;

			// Down two weeks: in a sheet, not a pull on the sheet.
			await drag(page, panel, '12', '25');
			await expect.poll(() => reported(page)).toEqual([range(form, '09', '25')]);
			expect((await panel.boundingBox())!.y).toBeCloseTo(before.y, 0);

			await day(panel, '2027-03-03').tap();
			await day(panel, '2027-03-05').tap();
			await expect.poll(() => reported(page)).toHaveLength(2);
			await expect(panel).toBeVisible();
			await panel.getByRole('button', { name: 'Done' }).tap();
			await expect(page.getByRole('dialog')).toHaveCount(0);
		});
	}
});

test.describe('the ends of a range under a mouse', () => {
	async function drag(page: Page, scope: Locator, from: string, to: string) {
		const start = await center(day(scope, `2027-03-${from}`));
		const end = await center(day(scope, `2027-03-${to}`));
		await page.mouse.move(start.x, start.y);
		await page.mouse.down();
		await page.mouse.move(end.x, end.y, { steps: 8 });
		await page.mouse.up();
	}

	test('are dragged, and the other days are not', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');
		await expect(day(calendar, '2027-03-12')).toHaveCSS('cursor', 'grab');
		await drag(page, calendar, '09', '02');
		await expect.poll(() => reported(page)).toEqual([range('range', '02', '12')]);
		await expect(calendar.locator('[data-pressed]')).toHaveCount(0);

		await drag(page, calendar, '23', '26');
		expect(await reported(page)).toHaveLength(1);
		await expect(grid(calendar)).toHaveAccessibleName('March 2027');
	});

	test('keep a popover open while dragged; its last day picked closes it', async ({ page }) => {
		await load(page);
		await page
			.getByRole('group', { name: 'Stay popover' })
			.getByRole('button', { name: 'Choose dates' })
			.click();
		const panel = page.getByRole('dialog');
		await expect(grid(panel).first()).toBeVisible();
		await page.waitForTimeout(500);
		await drag(page, panel, '12', '25');
		await expect.poll(() => reported(page)).toEqual([range('popover', '09', '25')]);
		await expect(panel).toBeVisible();
		await expect(panel.locator('[data-picker-done]')).toHaveCount(0);

		await day(panel, '2027-03-03').click();
		await day(panel, '2027-03-05').click();
		await expect(panel).toHaveCount(0);
		expect(await reported(page)).toHaveLength(2);
	});

	test('are left as they were by the keyboard, which picks as before', async ({ page }) => {
		await load(page);
		const calendar = page.getByTestId('range');
		await day(calendar, '2027-03-09').focus();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
		await expect.poll(() => reported(page)).toEqual([range('range', '10', '12')]);
	});
});
