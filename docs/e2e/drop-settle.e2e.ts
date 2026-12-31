import { expect, test, type Locator, type Page } from '@playwright/test';

// A dropped item settled with a jump: its lift (the tilt and the floating shadow) was on the copy
// under the pointer, which went at the drop, so the item lay flat at once and only slid. It
// now settles from the copy: it travels from where it was let go, and its tilt and shadow come
// down on the same spring. Each case records every frame from the release, and reads that the
// item was still on its way right after the drop and at rest within 500ms. With reduced motion
// it is in its place at once, and only its shadow fades.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

type Point = { x: number; y: number };
type Frame = { t: number; moved: boolean; tilted: boolean; settling: number; shadow: string };

async function load(page: Page) {
	await page.goto('/lab/drag');
	await page.locator('main[data-hydrated]').waitFor();
}

async function centre(locator: Locator): Promise<Point> {
	const box = await locator.boundingBox();
	if (!box) throw new Error('Not on the page');
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Presses on `grip` with a mouse or a finger and carries it to `to`. It returns the release. */
async function carry(page: Page, grip: Locator, to: Point, touch: boolean) {
	const from = await centre(grip);
	let send: (point: Point) => Promise<unknown>;
	let release: () => Promise<unknown>;
	if (touch) {
		const cdp = await page.context().newCDPSession(page);
		const touchEvent = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
		await touchEvent('touchStart', from);
		await page.waitForTimeout(400);
		send = (point) => touchEvent('touchMove', point);
		release = () => touchEvent('touchEnd');
	} else {
		await page.mouse.move(from.x, from.y);
		await page.mouse.down();
		send = (point) => page.mouse.move(point.x, point.y);
		release = () => page.mouse.up();
	}
	for (let step = 1; step <= 12; step++) {
		await send({
			x: from.x + ((to.x - from.x) * step) / 12,
			y: from.y + ((to.y - from.y) * step) / 12
		});
	}
	await expect(page.locator('[data-sortable-overlay]')).toHaveCount(1);
	// Past the 150ms of the lift and of the room the others make.
	await page.waitForTimeout(300);
	return release;
}

/** Records the item with `key` on every frame for 700ms, from now. */
async function record(page: Page, key: string) {
	await page.evaluate((key) => {
		const frames: Frame[] = [];
		(window as unknown as { settleFrames: Frame[] }).settleFrames = frames;
		const start = performance.now();
		const sample = () => {
			const node = [...document.querySelectorAll<HTMLElement>(`[data-drag-key="${key}"]`)].find(
				(node) => !node.closest('[data-sortable-overlay]')
			);
			if (node) {
				const style = getComputedStyle(node);
				// The settle moves and tilts the item in its `transform` only.
				const matrix = new DOMMatrixReadOnly(
					style.transform === 'none' ? undefined : style.transform
				);
				frames.push({
					t: Math.round(performance.now() - start),
					moved: Math.abs(matrix.e) > 0.01 || Math.abs(matrix.f) > 0.01,
					tilted: Math.abs(matrix.b) > 1e-4 || (style.rotate !== 'none' && style.rotate !== '0deg'),
					settling: node.getAnimations().filter((animation) => animation.id === 'drag-settle')
						.length,
					shadow: style.boxShadow
				});
			}
			if (performance.now() - start < 700) requestAnimationFrame(sample);
		};
		requestAnimationFrame(sample);
	}, key);
}

async function frames(page: Page) {
	await page.waitForTimeout(800);
	return page.evaluate(() => (window as unknown as { settleFrames: Frame[] }).settleFrames);
}

/** The first frame the item was at rest for good: flat, in its place, and no settle running. */
function restsAt(all: Frame[]) {
	const last = all.findLastIndex((frame) => frame.moved || frame.tilted || frame.settling > 0);
	return all[last + 1]?.t ?? Infinity;
}

for (const touch of [false, true]) {
	test.describe(touch ? 'a drop by a finger' : 'a drop by a mouse', () => {
		if (touch) test.use(phone);

		test('a Kanban card settles from where it was let go', async ({ page }) => {
			await load(page);
			const board = page.getByTestId('kanban').locator('[data-kanban-board]');
			await board.evaluate((node) => (node.scrollLeft = 140));
			const card = board.locator('[data-drag-key="card:rojas"]');
			const tests = await board.locator('[data-column-id="tests"]').boundingBox();
			if (!tests) throw new Error('No column');
			const release = await carry(
				page,
				card,
				{ x: tests.x + 70, y: tests.y + tests.height - 24 },
				touch
			);
			await record(page, 'card:rojas');
			await release();
			const all = await frames(page);

			// Right after the drop the card is on its way, still tilted from the lift.
			const first = all.find((frame) => frame.settling > 0);
			expect(first, 'no settle after the drop').toBeTruthy();
			expect(first!.t).toBeLessThan(100);
			expect(first!.moved).toBe(true);
			expect(first!.tilted).toBe(true);
			expect(restsAt(all)).toBeLessThanOrEqual(500);
			await expect(page.getByTestId('board-order')).toHaveText(
				'referred:gomez tests:diaz,rojas treatment: archive:vega'
			);
		});

		test('a Kanban column settles from where it was let go', async ({ page }) => {
			await load(page);
			const board = page.getByTestId('kanban').locator('[data-kanban-board]');
			const header = board.locator('[data-column-id="tests"] [data-kanban-column-header]');
			// In sight on a phone too, which shows little more than a column.
			await header.evaluate((node) => node.scrollIntoView({ block: 'center', inline: 'center' }));
			const grip = await centre(header);
			// Over the middle of Referred, before it.
			const release = await carry(page, header, { x: grip.x - 140, y: grip.y }, touch);
			await record(page, 'column:tests');
			await release();
			const all = await frames(page);

			const first = all.find((frame) => frame.settling > 0);
			expect(first, 'no settle after the drop').toBeTruthy();
			expect(first!.moved || first!.tilted).toBe(true);
			expect(restsAt(all)).toBeLessThanOrEqual(500);
		});

		test('a Sortable row settles from where it was let go', async ({ page }) => {
			await load(page);
			const sortable = page.getByTestId('sortable');
			const row = sortable.locator('[data-drag-key="ramirez"]');
			const seen = await centre(sortable.locator('[data-sortable-list]').nth(2));
			const release = await carry(page, row.locator('[data-sortable-handle]'), seen, touch);
			await record(page, 'ramirez');
			await release();
			const all = await frames(page);

			const first = all.find((frame) => frame.settling > 0);
			expect(first, 'no settle after the drop').toBeTruthy();
			expect(first!.moved).toBe(true);
			expect(restsAt(all)).toBeLessThanOrEqual(500);
		});
	});
}

test.describe('with reduced motion', () => {
	test('a dropped card is in its place at once and only its shadow fades', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await load(page);
		const board = page.getByTestId('kanban').locator('[data-kanban-board]');
		const card = board.locator('[data-drag-key="card:rojas"]');
		const tests = await board.locator('[data-column-id="tests"]').boundingBox();
		if (!tests) throw new Error('No column');
		const release = await carry(
			page,
			card,
			{ x: tests.x + 70, y: tests.y + tests.height - 24 },
			false
		);
		await record(page, 'card:rojas');
		await release();
		const all = await frames(page);

		expect(all.some((frame) => frame.moved || frame.tilted)).toBe(false);
		const fading = all.filter((frame) => frame.settling > 0);
		expect(fading.length).toBeGreaterThan(0);
		// The shadow eases down: the first frames differ from the resting one.
		expect(fading[0].shadow).not.toBe(all.at(-1)!.shadow);
		expect(restsAt(all)).toBeLessThanOrEqual(300);
	});
});

test('a card picked up again while it settles goes on from where it stood', async ({ page }) => {
	await load(page);
	const board = page.getByTestId('kanban').locator('[data-kanban-board]');
	const card = board.locator('[data-drag-key="card:rojas"]');
	const tests = await board.locator('[data-column-id="tests"]').boundingBox();
	if (!tests) throw new Error('No column');
	const release = await carry(
		page,
		card,
		{ x: tests.x + 70, y: tests.y + tests.height - 24 },
		false
	);
	await release();
	await page.waitForTimeout(40);

	// From now on, every frame: the rect of what is drawn for the card (the item, or the copy
	// once there is one), and whether the item's settle still runs.
	type Pick = {
		left: number;
		top: number;
		copy: boolean;
		settling: boolean;
		copySettling: boolean;
	};
	await page.evaluate(() => {
		const picks: Pick[] = [];
		(window as unknown as { picks: Pick[] }).picks = picks;
		const start = performance.now();
		const sample = () => {
			const item = document.querySelector<HTMLElement>(
				'[data-testid="kanban"] [data-drag-key="card:rojas"]'
			)!;
			const copy = document.querySelector<HTMLElement>('[data-sortable-overlay] [data-lifted]');
			const rect = (copy ?? item).getBoundingClientRect();
			picks.push({
				left: rect.left + rect.width / 2,
				top: rect.top + rect.height / 2,
				copy: !!copy,
				settling: item.getAnimations().some((animation) => animation.id === 'drag-settle'),
				copySettling: !!copy?.getAnimations().some((animation) => animation.id === 'drag-settle')
			});
			if (performance.now() - start < 400) requestAnimationFrame(sample);
		};
		requestAnimationFrame(sample);
	});
	const midway = await card.evaluate((node) => {
		const animation = node.getAnimations().find((animation) => animation.id === 'drag-settle');
		return { running: animation?.playState === 'running', rect: node.getBoundingClientRect() };
	});
	expect(midway.running).toBe(true);

	// Pressed where the card is drawn now, mid-way, and carried past the threshold in one move,
	// then held still.
	const at = {
		x: midway.rect.x + midway.rect.width / 2,
		y: midway.rect.y + midway.rect.height / 2
	};
	const step = { x: 8, y: 0 };
	await page.mouse.move(at.x, at.y);
	await page.mouse.down();
	await page.mouse.move(at.x + step.x, at.y + step.y);
	await expect(page.locator('[data-sortable-overlay]')).toHaveCount(1);
	await page.waitForTimeout(450);
	const picks = await page.evaluate(() => (window as unknown as { picks: Pick[] }).picks);
	await page.mouse.up();

	const pickup = picks.findIndex((pick) => pick.copy);
	expect(pickup, 'no copy under the pointer').toBeGreaterThan(0);
	const [before, after] = [picks[pickup - 1], picks[pickup]];
	// The item kept settling while pressed: it was not stopped at the press.
	expect(before.settling).toBe(true);
	// The copy appears where the card was drawn a frame before, moved by the pointer only.
	expect(Math.abs(after.left - step.x - before.left)).toBeLessThanOrEqual(2);
	expect(Math.abs(after.top - step.y - before.top)).toBeLessThanOrEqual(2);
	// The copy takes the tilt and the shadow over on the spring.
	expect(after.copySettling).toBe(true);
});

// The board scrolls, so it clips: a card let go outside it vanished and slid in from its edge. A
// stand-in under the body settles in its place, and the card shows once it has landed.
for (const touch of [false, true]) {
	test.describe(`let go outside the board by a ${touch ? 'finger' : 'mouse'}`, () => {
		if (touch) test.use(phone);

		test('a card settles in full view', async ({ page }) => {
			await load(page);
			const card = page.getByTestId('kanban').locator('[data-drag-key="card:rojas"]');
			await card.scrollIntoViewIfNeeded();
			const from = await centre(card);
			const release = await carry(page, card, { x: from.x + 20, y: from.y - 160 }, touch);
			// Read as it is added: its first frame, where the card was let go.
			await page.evaluate(() => {
				new MutationObserver((records, observer) => {
					const layer = document.querySelector('[data-drag-stand-in]');
					if (!layer) return;
					observer.disconnect();
					requestAnimationFrame(() => {
						const board = document.querySelector('[data-testid="kanban"] [data-kanban-board]')!;
						const card = board.querySelector('[data-drag-key="card:rojas"]')!;
						(window as unknown as { stood: object }).stood = {
							top: layer.firstElementChild!.getBoundingClientRect().top,
							board: board.getBoundingClientRect().top,
							card: getComputedStyle(card).opacity
						};
					});
				}).observe(document.body, { childList: true });
			});
			await release();

			const stood = () =>
				page.evaluate(
					() =>
						(window as unknown as { stood?: { top: number; board: number; card: string } }).stood
				);
			await expect.poll(stood).toBeTruthy();
			const drawn = (await stood())!;
			// Above the board, where nothing cuts it, while the card itself does not show.
			expect(drawn.top).toBeLessThan(drawn.board);
			expect(drawn.card).toBe('0');

			await expect(page.locator('[data-drag-stand-in]')).toHaveCount(0);
			await expect(card).toHaveCSS('opacity', '1');
		});
	});
}

// A row of a list has no ground of its own at rest: on its way to its place it read through the
// rows it passed over.
test('a row settles on a ground of its own', async ({ page }) => {
	await load(page);
	const row = page.getByTestId('sortable').locator('[data-drag-key="ramirez"]');
	const grip = row.locator('[data-sortable-handle]');
	const from = await centre(grip);
	const release = await carry(page, grip, { x: from.x, y: from.y + 52 }, false);
	await release();
	await expect(row).toHaveAttribute('data-settling', '');
	await expect(row).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await expect(row).not.toHaveAttribute('data-settling');
});

// The ground stayed until the spring had run out, well after the row looked still, and then went at
// once: the row seemed to take a moment more to land.
for (const touch of [false, true]) {
	test.describe(touch ? 'finger' : 'mouse', () => {
		if (touch) test.use(phone);
		test('the ground of a settling row fades out as it arrives', async ({ page }) => {
			await load(page);
			const row = page.getByTestId('sortable').locator('[data-drag-key="ramirez"]');
			const grip = row.locator('[data-sortable-handle]');
			const from = await centre(grip);
			const release = await carry(page, grip, { x: from.x, y: from.y + 52 }, touch);
			await row.evaluate((node) => {
				const grounds: { t: number; color: string }[] = [];
				(window as unknown as { grounds: typeof grounds }).grounds = grounds;
				let start = 0;
				const tick = () => {
					if (node.hasAttribute('data-settling')) start ||= performance.now();
					if (start) {
						const color = getComputedStyle(node).backgroundColor;
						grounds.push({ t: performance.now() - start, color });
					}
					if (!start || performance.now() - start < 600) requestAnimationFrame(tick);
				};
				tick();
			});
			await release();
			await page.waitForTimeout(800);
			const grounds = await page.evaluate(
				() => (window as unknown as { grounds: { t: number; color: string }[] }).grounds
			);
			const rest = grounds.at(-1)!.color;
			expect(grounds[0].color).not.toBe(rest);
			// On its way out it passes through shades between the two, and it is out by the arrival.
			expect(new Set(grounds.map(({ color }) => color)).size).toBeGreaterThan(2);
			expect(grounds.findLast(({ color }) => color !== rest)!.t).toBeLessThan(260);
		});
	});
}

// Under a mouse the button of the menu of moves shows on hover, and neither the copy nor a settling
// card is hovered: it popped up only once the card had landed.
test('the menu of moves stays with a card carried and settling', async ({ page }) => {
	await load(page);
	const card = page.getByTestId('kanban').locator('[data-drag-key="card:rojas"]');
	const tests = await page.getByTestId('kanban').locator('[data-column-id="tests"]').boundingBox();
	if (!tests) throw new Error('No column');
	await card.scrollIntoViewIfNeeded();
	const release = await carry(page, card, { x: tests.x + 70, y: tests.y + 80 }, false);
	const copy = page.locator('[data-sortable-overlay] [data-sortable-move-targets]');
	await expect(copy).toHaveCSS('opacity', '1');
	// Read on the first frame of the settle.
	await page.evaluate(() => {
		new MutationObserver((records, observer) => {
			const node = document.querySelector('[data-settling] [data-sortable-move-targets]');
			if (!node) return;
			observer.disconnect();
			requestAnimationFrame(() => {
				(window as unknown as { dots: string }).dots = getComputedStyle(node).opacity;
			});
		}).observe(document.body, { subtree: true, attributeFilter: ['data-settling'] });
	});
	await release();
	await expect
		.poll(() => page.evaluate(() => (window as unknown as { dots?: string }).dots))
		.toBe('1');
});

test('the copy under the pointer reads right to left where its root does', async ({ page }) => {
	await load(page);
	await page.getByTestId('sortable').evaluate((node) => node.setAttribute('dir', 'rtl'));
	const row = page.getByTestId('sortable').locator('[data-drag-key="ramirez"]');
	const grip = row.locator('[data-sortable-handle]');
	const from = await centre(grip);
	const release = await carry(page, grip, { x: from.x, y: from.y + 52 }, false);
	await expect(page.locator('[data-sortable-overlay] [data-lifted]')).toHaveCSS('direction', 'rtl');
	await release();
});

/** Makes every settle from now on last ten times as long. */
function slowSettle(page: Page) {
	return page.evaluate(() => {
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (keyframes, options) {
			const motion = animate.call(this, keyframes, options);
			if (motion.id === 'drag-settle') motion.playbackRate = 0.1;
			return motion;
		};
	});
}

/** Presses on `from` with the mouse and carries it by `dy` at once, with no wait for the copy. */
async function flick(page: Page, from: Point, dy: number) {
	await page.mouse.move(from.x, from.y);
	await page.mouse.down();
	await page.mouse.move(from.x, from.y + dy / 2);
	await page.mouse.move(from.x, from.y + dy);
}

// The settle holds the row's own transitions off. The next drag opens before it ends, and the row
// that is still settling has to make room for it like the others.
test('a row still settling slides out of the way of the next drag', async ({ page }) => {
	await load(page);
	const list = page.getByTestId('sortable');
	const row = list.locator('[data-drag-key="ramirez"]:not([data-lifted])');
	const next = list.locator('[data-drag-key="ortega"]:not([data-lifted])');
	const grip = next.locator('[data-sortable-handle]');
	const first = await centre(row);
	const pitch = (await centre(next)).y - first.y;
	const release = await carry(
		page,
		row.locator('[data-sortable-handle]'),
		{ x: (await centre(row.locator('[data-sortable-handle]'))).x, y: first.y + pitch * 2 },
		false
	);
	// The settle is still running through the whole of the next drag.
	await slowSettle(page);
	await release();
	await expect(row).toHaveAttribute('data-settling', '');

	const at = await centre(grip);
	const places = row.evaluate(
		(node) =>
			new Promise<number[]>((done) => {
				const seen: number[] = [];
				const end = performance.now() + 700;
				const frame = () => {
					const shift = parseFloat(getComputedStyle(node).translate.split(' ')[1] ?? '0');
					seen.push(Number.isNaN(shift) ? 0 : shift);
					if (performance.now() < end) requestAnimationFrame(frame);
					else done(seen);
				};
				frame();
			})
	);
	await flick(page, at, pitch * 2.3);
	const shifts = await places;
	await page.mouse.up();

	const room = Math.min(...shifts);
	expect(room, 'the row made no room').toBeLessThan(-pitch / 2);
	expect(shifts.some((shift) => shift < -1 && shift > room + 1)).toBe(true);
});

// A second drop while the first settle still runs cancels it, and its transitions came back as the
// ones held off: the row jumped in every drag from then on.
test('a row dropped again before it landed gets its own transitions back', async ({ page }) => {
	await load(page);
	const row = page.getByTestId('sortable').locator('[data-drag-key="ramirez"]:not([data-lifted])');
	const grip = row.locator('[data-sortable-handle]');
	const from = await centre(grip);
	const release = await carry(page, grip, { x: from.x, y: from.y + 52 }, false);
	await slowSettle(page);
	await release();
	await expect(row).toHaveAttribute('data-settling', '');
	await flick(page, await centre(grip), -40);
	await page.mouse.up();

	await expect(row).not.toHaveAttribute('data-settling');
	await expect.poll(() => row.evaluate((node) => node.style.transition)).toBe('');
});
