import { devices, expect, test, type Page } from '@playwright/test';

// A submenu of the action sheet is a page pushed on it, as on a phone's navigation. The motion is
// held still with the animations' own clock, so no assertion depends on how fast a machine is.

const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];
test.use(phone);

async function open(page: Page, menu: RegExp) {
	await page.goto('/lab/submenu-push');
	await expect(page.locator('main[data-hydrated]')).toBeVisible();
	await page.getByRole('button', { name: menu }).tap();
	await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');
	// Where it rests: a press by coordinates on a sheet still coming up would miss.
	await page.evaluate(() => Promise.all(document.getAnimations().map((motion) => motion.finished)));
}

type Frame = {
	/** The top edge the shadow hangs from, the surface's and each page's. */
	lid: number;
	mover: number;
	pages: number[];
	/** Each page's rows, sideways. */
	xs: number[];
	cancel: number;
	bottom: number;
};

/**
 * Presses the row `name` and reads the sheet at each of `times`, in ms, with the motion stopped
 * there. All in the page at once: the leaving page is unmounted by a timer of real time.
 */
function press(page: Page, name: string, times: number[]) {
	return page.evaluate(
		async ([name, times]) => {
			const read = () => {
				const card = document.querySelector('[data-menu-card]')!;
				const top = (selector: string) => card.querySelector(selector)!.getBoundingClientRect().top;
				const pages = [...card.querySelectorAll('[data-menu-page]')];
				return {
					lid: top('[data-menu-lid]'),
					mover: top('[data-menu-mover]'),
					pages: pages.map((page) => page.getBoundingClientRect().top),
					xs: pages.map(
						(page) => page.querySelector('[data-menu-body]')!.getBoundingClientRect().left
					),
					cancel: document.querySelector('[data-menu-cancel-card]')!.getBoundingClientRect().top,
					bottom: card.getBoundingClientRect().bottom
				};
			};
			const rows = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
			rows.filter((row) => row.textContent!.trim() === name && !row.closest('[inert]'))[0]!.click();
			await new Promise(requestAnimationFrame);
			const motions = document.getAnimations();
			for (const motion of motions) motion.pause();
			return times.map((time) => {
				for (const motion of motions) motion.currentTime = time;
				return read();
			});
		},
		[name, times] as const
	) as Promise<Frame[]>;
}

test('the shadow of the card does not fall over the Cancel', async ({ page }) => {
	await open(page, /^Patient/);
	const [card, cancel] = await page.evaluate(() =>
		['[data-menu-card]', '[data-menu-cancel-card]'].map((part) => {
			const { position, zIndex } = getComputedStyle(document.querySelector(part)!);
			return position === 'static' ? -1 : Number(zIndex) || 0;
		})
	);
	// It comes after the card in the page, so the same layer is over it.
	expect(cancel).toBeGreaterThanOrEqual(card);
});

const TIMES = [0, 20, 60, 120, 240, 359];

test('the pages ride on the top edge of the sheet, and the Cancel stays still', async ({
	page
}) => {
	await open(page, /^Patient/);
	const cancel = await page.locator('[data-menu-cancel-card]').boundingBox();
	for (const name of ['Assign to', 'Back']) {
		for (const frame of await press(page, name, TIMES)) {
			// One sheet: its shadow, its surface and both pages share a top edge on every frame.
			for (const top of [frame.lid, ...frame.pages]) {
				expect(Math.abs(top - frame.mover), name).toBeLessThan(0.5);
			}
			expect(frame.cancel).toBeCloseTo(cancel!.y, 1);
		}
		await page.evaluate(() => document.getAnimations().forEach((motion) => motion.finish()));
		await page.waitForTimeout(100);
	}
});

test('only translate, scale and opacity animate, with no layout on a frame', async ({ page }) => {
	await open(page, /^Patient/);
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Performance.enable');
	const layouts = async () =>
		(await cdp.send('Performance.getMetrics')).metrics.find(({ name }) => name === 'LayoutCount')!
			.value;

	for (const name of ['Assign to', 'Back']) {
		await page.getByRole('menuitem', { name }).tap();
		const moved = await page.evaluate(() =>
			document
				.getAnimations()
				.flatMap((motion) => (motion.effect as KeyframeEffect).getKeyframes())
				.flatMap((step) => Object.keys(step))
				.filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key))
		);
		expect(moved, name).toContain('translate');
		expect(
			moved.filter((key) => !['translate', 'scale', 'opacity'].includes(key)),
			name
		).toEqual([]);
		// Past the tap's own work, and well before the end.
		await page.waitForTimeout(80);
		const before = await layouts();
		await page.waitForTimeout(180);
		// A layout per frame would be ten of them here; one is a stray, not the motion.
		expect((await layouts()) - before, name).toBeLessThanOrEqual(1);
		await page.waitForTimeout(300);
	}
});

test('a submenu opened again after Back is there to see, its row lit meanwhile', async ({
	page
}) => {
	await open(page, /^Appointment/);
	const row = page.getByRole('menuitem', { name: 'Send to' });
	for (let turn = 0; turn < 3; turn++) {
		await row.tap();
		await expect(row).toHaveAttribute('aria-expanded', 'true');
		const choice = page.getByRole('menuitem', { name: 'Sede Rosario' });
		// Hit at its own place: nothing over it, and nothing cuts it.
		await expect
			.poll(() =>
				choice.evaluate((node) => {
					const { x, y, width, height } = node.getBoundingClientRect();
					return node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
				})
			)
			.toBe(true);
		await page.getByRole('menuitem', { name: 'Back' }).tap();
		await expect(page.getByRole('menu')).toHaveCount(1);
		await expect(page.locator('[data-highlighted], [data-lit]')).toHaveCount(0);
	}
});

test('a Back in the middle of the push turns round from where it is', async ({ page }) => {
	await open(page, /^Patient/);
	for (const time of [30, 100, 200]) {
		const [held] = await press(page, 'Assign to', [time]);
		const [turned] = await press(page, 'Back', [0]);
		expect(Math.abs(turned!.mover - held!.mover), `${time}ms`).toBeLessThan(1);
		for (const [index, x] of held!.xs.entries()) {
			expect(Math.abs(turned!.xs[index]! - x), `${time}ms, page ${index}`).toBeLessThan(1);
		}
		await page.evaluate(() => document.getAnimations().forEach((motion) => motion.finish()));
		await expect(page.getByRole('menu')).toHaveCount(1);
	}
});

test('right to left, the push is mirrored', async ({ page }) => {
	await open(page, /^Patient/);
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	// The chevrons point the way the push goes, the row's at its trailing end.
	const row = page.getByRole('menuitem', { name: 'Assign to' });
	const chevron = row.locator('svg').last();
	await expect(chevron).toHaveCSS('scale', '-1 1');
	const [rowBox, chevronBox] = [(await row.boundingBox())!, (await chevron.boundingBox())!];
	expect(chevronBox.x + chevronBox.width).toBeLessThan(rowBox.x + rowBox.width / 2);
	const [start, middle] = await press(page, 'Assign to', [0, 60]);
	// The new page comes from the left, and the rows under it give way to the right.
	expect(middle!.xs[1]).toBeGreaterThan(start!.xs[1]!);
	expect(middle!.xs[0]).toBeGreaterThan(start!.xs[0]!);
	await expect(page.getByRole('menuitem', { name: 'Back' }).locator('svg')).toHaveCSS(
		'scale',
		'-1 1'
	);
});

test('a row lights as the finger lands', async ({ page }) => {
	await open(page, /^Appointment/);
	const row = page.getByRole('menuitem', { name: 'Edit' });
	const box = (await row.boundingBox())!;
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Input.dispatchTouchEvent', {
		type: 'touchStart',
		touchPoints: [{ x: box.x + 40, y: box.y + box.height / 2 }]
	});
	await expect(row).toHaveAttribute('data-lit', '');
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
	await expect(row).not.toHaveAttribute('data-lit');
});

test('a choice two submenus deep closes the whole sheet, which opens again at its first page', async ({
	page
}) => {
	await open(page, /^Study results/);
	await page.getByRole('menuitem', { name: 'Share' }).tap();
	await page.getByRole('menuitem', { name: 'Send to a branch' }).tap();
	await page.getByRole('menuitem', { name: 'Sede Rosario' }).tap();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.getByTestId('action')).toContainText('Sent to Sede Rosario');
	await page.getByRole('button', { name: /^Study results/ }).tap();
	await expect(page.getByRole('menu')).toHaveCount(1);
});

test('the rows of a pushed page are whole before the sheet stops', async ({ page }) => {
	await open(page, /^Patient/);
	// Held 140ms in, and then at the end.
	const [held, rest] = await page.evaluate(async () => {
		const named = (name: string) =>
			[...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
				(row) => row.textContent!.trim() === name
			)!;
		named('Assign to').click();
		await new Promise(requestAnimationFrame);
		const motions = document.getAnimations();
		for (const motion of motions) motion.pause();
		return [140, 1000].map((time) => {
			for (const motion of motions) motion.currentTime = time;
			const row = named('Dra. Lucía Fernández');
			return {
				x: row.getBoundingClientRect().x,
				opacity: getComputedStyle(row.closest('[data-menu-body]')!).opacity,
				top: document.querySelector('[data-menu-mover]')!.getBoundingClientRect().top
			};
		});
	});
	expect(held!.opacity).toBe('1');
	expect(held!.x).toBeCloseTo(rest!.x, 1);
	expect(held!.top - rest!.top).toBeGreaterThan(1);
});

test.describe('a sheet too short for its rows', () => {
	test.use({ viewport: { width: 390, height: 400 } });

	test('fades them at its ends, and they pass under the submenu’s bar', async ({ page }) => {
		await open(page, /Patient/);
		const dialog = page.getByRole('dialog');
		const lists = dialog.locator('[data-menu-rows]');
		// Rows that fit are left as they are.
		await expect(lists.first()).not.toHaveAttribute('data-scroll-under');
		await expect(dialog.locator('[data-scroll-edge]')).toHaveCount(0);

		await dialog.getByRole('menuitem', { name: 'Assign to' }).tap();
		const rows = lists.last();
		await expect(rows).toHaveAttribute('data-scroll-under', 'top bottom');
		await expect(dialog.locator('[data-menu-bar]')).toHaveAttribute('data-floats', 'top');
		await expect(dialog.locator('[data-scroll-edge]')).toHaveCount(2);

		// At rest the first row is clear of the bar, and a scroll takes it under.
		const bar = dialog.locator('[data-menu-bar]');
		const header = (await bar.elementHandle())!;
		const clear = () =>
			rows.evaluate((list, header) => {
				const first = list.querySelector('[role^="menuitem"]')!;
				return first.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
			}, header);
		await expect.poll(async () => Math.round(await clear())).toBeGreaterThanOrEqual(0);
		await rows.evaluate((list) => (list.scrollTop = 100));
		await expect(rows).toHaveAttribute('data-past', /top/);
		await expect(dialog.locator('[data-scroll-edge="top"]')).toHaveAttribute('data-more', 'true');
	});
});
