import { expect, test, type Locator, type Page } from '@playwright/test';

// The thumb of a switch and the chip of a segmented set follow a finger or the mouse, and go
// where they are thrown. The value changes once, when they are let go.

async function load(page: Page) {
	test.setTimeout(90_000);
	await page.goto('/lab/thumb-drag', { waitUntil: 'networkidle' });
	await page.locator('main[data-hydrated]').waitFor({ timeout: 60_000 });
}

const middle = async (part: Locator) => {
	const box = (await part.boundingBox())!;
	return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
};

/** Drags from the middle of `part`, `dx` across, and stops before it lets go. */
async function dragTo(page: Page, part: Locator, dx: number) {
	const { x, y } = await middle(part);
	await page.mouse.move(x, y);
	await page.mouse.down();
	for (let step = 1; step <= 8; step++) {
		await page.mouse.move(x + (dx * step) / 8, y);
		await page.waitForTimeout(16);
	}
	// A hand that stops before it lets go throws nothing.
	await page.waitForTimeout(150);
}

async function drag(page: Page, part: Locator, dx: number) {
	await dragTo(page, part, dx);
	await page.mouse.up();
}

const switchOf = (page: Page, name: string) => page.getByRole('switch', { name, exact: true });

/**
 * Watches `part` inside `box`, frame by frame: the answer is how far it ever stuck out at a side.
 */
async function sticksOut(box: Locator, part: string) {
	const worst = await box.evaluateHandle((node, part) => {
		const seen = { out: 0 };
		const look = () => {
			const outer = node.getBoundingClientRect();
			const inner = node.querySelector(part)!.getBoundingClientRect();
			seen.out = Math.max(seen.out, outer.left - inner.left, inner.right - outer.right);
			requestAnimationFrame(look);
		};
		look();
		return seen;
	}, part);
	return async () => (await worst.jsonValue()).out;
}

/** Where the thumb is drawn, from the left edge of its switch. */
const thumbAt = async (root: Locator) => {
	const thumb = await root.locator('[data-switch-thumb]').boundingBox();
	return thumb!.x - (await root.boundingBox())!.x;
};

test.describe('a switch', () => {
	test('follows the pointer, and changes once when let go', async ({ page }) => {
		await load(page);
		const wifi = switchOf(page, 'Wi-Fi');
		const rest = await thumbAt(wifi);
		// The first 4px tell a drag from a tap.
		await dragTo(page, wifi, 14);
		expect(await thumbAt(wifi)).toBeCloseTo(rest + 10, 0);
		await expect(wifi).toHaveAttribute('aria-checked', 'false');
		await page.mouse.up();
		await expect(page.getByTestId('switch-state')).toHaveText('on, 1 changes');
		await expect.poll(() => thumbAt(wifi)).toBeCloseTo(rest + 16, 0);

		// Past the end it stays at the end.
		await dragTo(page, wifi, -60);
		expect(await thumbAt(wifi)).toBeCloseTo(rest, 0);
		await page.mouse.up();
		await expect(page.getByTestId('switch-state')).toHaveText('off, 2 changes');
	});

	for (const name of ['Small', 'Wi-Fi', 'Large', 'From the right']) {
		test(`never leaves its track, dragged or thrown: ${name}`, async ({ page }) => {
			await load(page);
			const root = switchOf(page, name);
			await root.scrollIntoViewIfNeeded();
			const watch = await sticksOut(root, '[data-switch-thumb]');
			const { x, y } = await middle(root);
			await page.mouse.move(x, y);
			await page.mouse.down();
			// Past one end and past the other, slowly, then thrown at each.
			for (const to of [80, -80, 80]) {
				await page.mouse.move(x + to, y, { steps: 8 });
				await page.waitForTimeout(80);
			}
			await page.mouse.up();
			await page.waitForTimeout(600);
			for (const to of [-60, 60]) {
				await page.mouse.move(x, y);
				await page.mouse.down();
				await page.mouse.move(x + to, y, { steps: 3 });
				await page.mouse.up();
				await page.waitForTimeout(600);
			}
			expect(await watch()).toBeLessThan(0.5);
		});
	}

	test('writes only where the thumb is while it moves', async ({ page }) => {
		await load(page);
		const wifi = switchOf(page, 'Wi-Fi');
		const { x, y } = await middle(wifi);
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x + 7, y, { steps: 2 });
		const writes = await wifi.evaluateHandle((node) => {
			const seen: string[] = [];
			new MutationObserver((records) => {
				for (const record of records) {
					const part = record.target === node ? 'track' : 'thumb';
					seen.push(`${part} ${record.attributeName}`);
				}
			}).observe(node, { attributes: true, subtree: true });
			return seen;
		});
		await page.mouse.move(x + 9, y, { steps: 2 });
		await page.waitForTimeout(100);
		expect([...new Set(await writes.jsonValue())]).toEqual(['thumb style']);
		await page.mouse.up();
	});

	test('takes a move of a few pixels as the tap it is', async ({ page }) => {
		await load(page);
		await drag(page, switchOf(page, 'Wi-Fi'), 2);
		await expect(page.getByTestId('switch-state')).toHaveText('on, 1 changes');
	});

	test('is thrown to the other side by a short fast move', async ({ page }) => {
		await load(page);
		const wifi = switchOf(page, 'Wi-Fi');
		const { x, y } = await middle(wifi);
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x + 7, y, { steps: 2 });
		await page.mouse.up();
		await expect(wifi).toHaveAttribute('aria-checked', 'true');
	});

	for (const name of ['Locked', 'Read only', 'Refused']) {
		test(`keeps its value: ${name}`, async ({ page }) => {
			await load(page);
			const root = switchOf(page, name);
			const checked = await root.getAttribute('aria-checked');
			const rest = await thumbAt(root);
			await drag(page, root, checked === 'true' ? -30 : 30);
			await expect.poll(() => thumbAt(root)).toBeCloseTo(rest, 0);
			await expect(root).toHaveAttribute('aria-checked', checked!);
		});
	}

	test('goes the other way in a page read from the right', async ({ page }) => {
		await load(page);
		const root = switchOf(page, 'From the right');
		const rest = await thumbAt(root);
		await drag(page, root, -30);
		await expect(root).toHaveAttribute('aria-checked', 'true');
		await expect.poll(() => thumbAt(root)).toBeLessThan(rest - 10);
	});
});

/** How far the chip is from the segment that is chosen. */
const chipOff = async (list: Locator, chip: string) => {
	const a = (await list.locator(chip).boundingBox())!;
	const b = (await list.locator('[data-selected]').boundingBox())!;
	return Math.max(Math.abs(a.x - b.x), Math.abs(a.width - b.width));
};

const across = async (from: Locator, to: Locator) => (await middle(to)).x - (await middle(from)).x;

test.describe('segmented tabs', () => {
	const chip = '[data-tabs-indicator]';
	const list = (page: Page, name = 'View') => page.getByRole('tablist', { name, exact: true });
	const tab = (page: Page, name: string) => list(page).getByRole('tab', { name, exact: true });

	test('drag the chip from the chosen tab, and change once', async ({ page }) => {
		await load(page);
		await dragTo(page, tab(page, 'day'), await across(tab(page, 'day'), tab(page, 'year')));
		await expect(page.getByTestId('tabs-state')).toHaveText('day, 0 changes');
		await page.mouse.up();
		await expect(page.getByTestId('tabs-state')).toHaveText('year, 1 changes');
		await expect.poll(() => chipOff(list(page), chip)).toBeLessThan(0.6);
	});

	test('keep the chip in the rail, dragged or thrown past an end', async ({ page }) => {
		await load(page);
		const watch = await sticksOut(list(page), chip);
		for (const [from, dx] of [
			['day', 600],
			['year', -600],
			['day', -200],
			['day', 600]
		] as const) {
			const { x, y } = await middle(tab(page, from));
			await page.mouse.move(x, y);
			await page.mouse.down();
			await page.mouse.move(x + dx, y, { steps: 3 });
			await page.mouse.up();
			await page.waitForTimeout(700);
		}
		expect(await watch()).toBeLessThan(0.5);
	});

	test('pass over a disabled tab', async ({ page }) => {
		await load(page);
		await drag(page, tab(page, 'day'), await across(tab(page, 'day'), tab(page, 'month')));
		await expect(page.getByTestId('tabs-state')).toHaveText(/^(week|year), 1 changes$/);
		await expect.poll(() => chipOff(list(page), chip)).toBeLessThan(0.6);
	});

	test('do not drag from another tab', async ({ page }) => {
		await load(page);
		await drag(page, tab(page, 'week'), 120);
		await expect(page.getByTestId('tabs-state')).toHaveText('day, 0 changes');
	});

	test('put the chip in its place at once with reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await load(page);
		await drag(page, tab(page, 'day'), await across(tab(page, 'day'), tab(page, 'week')));
		await expect(tab(page, 'week')).toHaveAttribute('aria-selected', 'true');
		await expect.poll(() => chipOff(list(page), chip)).toBeLessThan(0.6);
		expect(
			await list(page)
				.locator(chip)
				.evaluate((node) => node.getAnimations().length)
		).toBe(0);
	});

	test('let the chip be grabbed again on its way', async ({ page }) => {
		await load(page);
		await drag(page, tab(page, 'day'), await across(tab(page, 'day'), tab(page, 'year')));
		await expect(tab(page, 'year')).toHaveAttribute('aria-selected', 'true');
		await drag(page, tab(page, 'year'), await across(tab(page, 'year'), tab(page, 'week')));
		await expect(tab(page, 'week')).toHaveAttribute('aria-selected', 'true');
		await expect.poll(() => chipOff(list(page), chip)).toBeLessThan(0.6);
	});
});

test('a segmented toggle group drags its chip to another toggle', async ({ page }) => {
	await load(page);
	const group = page.locator('[aria-label="Alignment"]');
	const item = (name: string) => group.getByText(name, { exact: true });
	await drag(page, item('left'), await across(item('left'), item('right')));
	await expect(page.getByTestId('group-state')).toHaveText('right');
	await expect.poll(() => chipOff(group, '[data-chip]')).toBeLessThan(0.6);
});

test.describe('under a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	/** A swipe by one finger, which the browser may take to scroll the page. */
	async function swipe(page: Page, part: Locator, dx: number, dy: number) {
		const { x, y } = await middle(part);
		const client = await page.context().newCDPSession(page);
		const touch = (type: string, points: { x: number; y: number }[]) =>
			client.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: points });
		await touch('touchStart', [{ x, y }]);
		for (let step = 1; step <= 10; step++) {
			await touch('touchMove', [{ x: x + (dx * step) / 10, y: y + (dy * step) / 10 }]);
			await page.waitForTimeout(16);
		}
		await page.waitForTimeout(150);
		await touch('touchEnd', []);
		await client.detach();
	}

	test('a swipe across drags the thumb, one down the page scrolls it', async ({ page }) => {
		await load(page);
		const wifi = switchOf(page, 'Wi-Fi');
		await swipe(page, wifi, 30, 0);
		await expect(page.getByTestId('switch-state')).toHaveText('on, 1 changes');
		expect(await page.evaluate(() => scrollY)).toBe(0);

		await swipe(page, wifi, 0, -200);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
		await expect(page.getByTestId('switch-state')).toHaveText('on, 1 changes');
	});

	test('a tap on the switch or on its label changes it once', async ({ page }) => {
		await load(page);
		await switchOf(page, 'Wi-Fi').tap();
		await expect(page.getByTestId('switch-state')).toHaveText('on, 1 changes');
		await page.getByText('Wi-Fi', { exact: true }).tap();
		await expect(page.getByTestId('switch-state')).toHaveText('off, 2 changes');
	});

	for (const set of [
		{ name: 'Reports', strip: 'tablist', option: 'tab', chip: '[data-tabs-indicator]' },
		{ name: 'Wards', strip: 'group', option: 'radio', chip: '[data-chip]' }
	] as const) {
		const stripOf = (page: Page) => page.locator(`[aria-label="${set.name}"]`);
		const optionOf = (page: Page, name: string) => stripOf(page).getByText(name, { exact: true });
		const scrolled = (page: Page) => stripOf(page).evaluate((node) => node.scrollLeft);
		const chosenText = (page: Page) => stripOf(page).locator('[data-selected]').innerText();

		test(`a long strip scrolls from any option but the chosen one: ${set.name}`, async ({
			page
		}) => {
			await load(page);
			await swipe(page, optionOf(page, 'Admissions'), -120, 0);
			await expect.poll(() => scrolled(page)).toBeGreaterThan(40);
			expect(await chosenText(page)).toBe('Overview');

			await stripOf(page).evaluate((node) => node.scrollTo(0, 0));
			await page.waitForTimeout(300);
			await swipe(page, optionOf(page, 'Overview'), 90, 0);
			await expect.poll(() => chosenText(page)).not.toBe('Overview');
		});

		test(`the chip held at an edge stays in the strip, which scrolls: ${set.name}`, async ({
			page
		}) => {
			await load(page);
			const strip = stripOf(page);
			await strip.scrollIntoViewIfNeeded();
			const box = (await strip.boundingBox())!;
			const from = await middle(optionOf(page, 'Overview'));
			const client = await page.context().newCDPSession(page);
			const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
				client.send('Input.dispatchTouchEvent', {
					type,
					touchPoints: x === undefined ? [] : [{ x, y: from.y }]
				});
			/** How far the chip sticks out of the strip, on the side that sticks out more. */
			const out = async () => {
				const chip = (await strip.locator(set.chip).boundingBox())!;
				return Math.max(box.x - chip.x, chip.x + chip.width - (box.x + box.width), 0);
			};
			const drive = async (a: number, b: number) => {
				for (let step = 1; step <= 10; step++) {
					await touch('touchMove', a + ((b - a) * step) / 10);
					await page.waitForTimeout(16);
					expect(await out()).toBeLessThan(1);
				}
			};

			await touch('touchStart', from.x);
			const edge = box.x + box.width - 4;
			await drive(from.x, edge);
			// Held there, the strip goes on under the chip to its end.
			await expect
				.poll(() => strip.evaluate((node) => node.scrollWidth - node.clientWidth - node.scrollLeft))
				.toBeLessThan(1);
			expect(await out()).toBeLessThan(1);
			await page.waitForTimeout(150);
			await touch('touchEnd');
			await expect.poll(() => chosenText(page)).toBe('Inventory');
			await expect.poll(() => chipOff(strip, set.chip)).toBeLessThan(0.6);

			// And back, to the start.
			await page.waitForTimeout(600);
			const back = await middle(optionOf(page, 'Inventory'));
			await touch('touchStart', back.x);
			await drive(back.x, box.x + 4);
			await expect.poll(() => scrolled(page)).toBeLessThan(1);
			await page.waitForTimeout(150);
			await touch('touchEnd');
			await expect.poll(() => chosenText(page)).toBe('Overview');
			await client.detach();
		});
	}
});
