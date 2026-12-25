import { expect, test, type Locator, type Page } from '@playwright/test';

// The Reasoning: a status line that opens on the agent's thinking. The content follows the stream
// to its end unless the reader scrolls up, the steps and the tool blocks open on their own, a
// failed step retries, and a reader's toggle during the run wins over the auto collapse. Each
// test runs with a mouse at a desktop's width and with a finger at a phone's.

const PAGE = '/docs/components/reasoning';

const devices = [
	{ name: 'mouse 1280', use: { viewport: { width: 1280, height: 900 } } },
	{
		name: 'touch 390',
		use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
	}
];

/** The demo whose content holds the given words. */
function demo(page: Page, text: string | RegExp) {
	const root = page.locator('[data-reasoning-root]').filter({ hasText: text }).first();
	return {
		root,
		trigger: root.locator('[data-reasoning-trigger]'),
		content: root.locator('[data-reasoning-content]')
	};
}

/** How far the content is from its end, in pixels. */
function distanceToEnd(content: Locator) {
	return content.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight);
}

for (const device of devices) {
	test.describe(device.name, () => {
		test.use(device.use);

		test.beforeEach(async ({ page, context }) => {
			// A cold dev server compiles the page on its first visit: give the hydration room.
			test.setTimeout(90_000);
			await context.grantPermissions(['clipboard-read', 'clipboard-write']);
			// The page's clock runs as the real one, until a test holds the stream still at a moment
			// it needs: a loaded machine must not let the run end under the test's feet.
			await page.clock.install();
			await page.goto(PAGE);
			await expect(page.locator('[data-shimmer-text][data-text]').first()).toBeAttached({
				timeout: 45_000
			});
		});

		test('the trigger opens and closes the content, and says so', async ({ page }) => {
			const { trigger, content } = demo(page, 'Hospital Italiano');
			// Rendered on the server, in the page while closed.
			await expect(content).toBeAttached();
			await expect(content).toBeHidden();
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(trigger).toHaveText(/Thought for\s*12s/);
			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			await expect(content).toBeVisible();
			await expect(content).toHaveAttribute('role', 'region');
			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(content).toBeHidden();
		});

		test('a step opens on its detail', async ({ page }) => {
			const { trigger, root } = demo(page, 'Hospital Italiano');
			await trigger.click();
			const step = root.locator('[data-reasoning-step]').first();
			const stepTrigger = step.locator('[data-reasoning-step-trigger]').first();
			await expect(stepTrigger).toHaveAttribute('aria-expanded', 'false');
			await expect(step.getByText('Two free slots next week')).toBeHidden();
			await stepTrigger.click();
			await expect(stepTrigger).toHaveAttribute('aria-expanded', 'true');
			await expect(step.getByText('Two free slots next week')).toBeVisible();
			// It says its status in words.
			await expect(stepTrigger).toContainText('Done');
		});

		test("a tool's input opens closed, and its copy button copies it", async ({ page }) => {
			const { trigger, root } = demo(page, 'Hospital Italiano');
			await trigger.click();
			const step = root.locator('[data-reasoning-step]').nth(1);
			await step.locator('[data-reasoning-step-trigger]').first().click();
			const input = step.locator('[data-reasoning-step-input]');
			const header = input.locator('[data-reasoning-step-trigger]');
			const code = input.locator('pre');
			await expect(header).toHaveAttribute('aria-expanded', 'false');
			await expect(code).toBeHidden();
			await header.click();
			await expect(header).toHaveAttribute('aria-expanded', 'true');
			await expect(code).toBeVisible();
			await expect(code).toContainText('TUR-20931');

			const copy = input.getByRole('button', { name: 'Copy' });
			await copy.click();
			// Without an `onCopy` of its own, the callback writes the value to the clipboard.
			await expect
				.poll(() => page.evaluate(() => navigator.clipboard.readText()))
				.toContain('"appointment": "TUR-20931"');
			await expect(input.getByRole('status')).toHaveText('Copied');
			await header.click();
			await expect(code).toBeHidden();
		});

		test('a failed step retries', async ({ page }) => {
			const { root } = demo(page, 'REFEPS');
			const step = root
				.locator('[data-reasoning-step]')
				.filter({ hasText: 'Querying the REFEPS registry' });
			await expect(step).toHaveAttribute('data-status', 'error');
			const trigger = step.locator('[data-reasoning-step-trigger]').first();
			await expect(trigger).toHaveAccessibleDescription('Failed after 4s');
			await expect(step.getByText('Failed after 4s')).toBeVisible();
			const retry = step.getByRole('button', { name: 'Retry' });
			await retry.click();
			await expect(step).toHaveAttribute('data-status', 'running');
			await expect(retry).toHaveCount(0);
			// The retry left with the focus on it: the focus goes to the step, not to the body.
			await expect(step.locator('[data-reasoning-step-trigger]').first()).toBeFocused();
			await expect(step).toHaveAttribute('data-status', 'done', { timeout: 5000 });
		});

		test('a failed step says what happened on a line of its own under the label', async ({
			page
		}) => {
			const { root } = demo(page, 'REFEPS');
			const step = root
				.locator('[data-reasoning-step]')
				.filter({ hasText: 'Querying the REFEPS registry' });
			const label = step.locator('[data-reasoning-step-label]');
			const words = step.locator('[data-reasoning-step-failure]');
			const retry = step.getByRole('button', { name: 'Retry' });
			const box = async (locator: Locator) => (await locator.boundingBox())!;
			const [first, second, button] = [await box(label), await box(words), await box(retry)];
			// Under the label and level with its start, the retry beside the words.
			expect(Math.abs(second.x - first.x)).toBeLessThanOrEqual(1);
			expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 4);
			expect(button.x).toBeGreaterThan(second.x + second.width);
			expect(Math.abs(button.y - second.y)).toBeLessThanOrEqual(1);
			// Neither time nor sign on the first line, and no word of the label cut.
			await expect(step.locator('[data-reasoning-step-status]')).toHaveCount(0);
			await expect(
				step.locator('[data-reasoning-step-trigger] [data-shimmer-elapsed]')
			).toHaveCount(0);
			expect(await label.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThan(2);

			// A finger gets 44px of the small button: the line, once open, clips nothing of it.
			if ('hasTouch' in device.use) {
				await retry.scrollIntoViewIfNeeded();
				await expect
					.poll(() =>
						retry.evaluate((node) => {
							const { left, width, bottom } = node.getBoundingClientRect();
							return node.contains(document.elementFromPoint(left + width / 2, bottom + 4));
						})
					)
					.toBe(true);
			}

			// The line closes as the retry runs, and the label stays where it was.
			await retry.click();
			await expect(words).toBeHidden();
			expect((await box(label)).x).toBe(first.x);
		});

		test('the sources open on their list', async ({ page }) => {
			const { root } = demo(page, 'pneumococcal');
			const sources = root.locator('[data-reasoning-sources-trigger]');
			await expect(sources).toHaveAttribute('aria-expanded', 'false');
			await expect(sources).toContainText('5 sources');
			await sources.click();
			await expect(sources).toHaveAttribute('aria-expanded', 'true');
			const links = root.locator('[data-reasoning-sources-content] a');
			await expect(links).toHaveCount(5);
			await expect(links.first()).toHaveAttribute('href', /argentina\.gob\.ar/);
		});

		test('the stream sticks to the end, pauses when the reader scrolls up, and jumps back', async ({
			page
		}) => {
			test.setTimeout(120_000);
			const live = page.locator('[data-reasoning-root]').nth(1);
			const content = live.locator('[data-reasoning-content]');
			await live.scrollIntoViewIfNeeded();
			// A run of its own, under the test's clock: the first one may be over on a slow machine.
			await expect(live).not.toHaveAttribute('data-streaming', { timeout: 30_000 });
			await page.getByRole('button', { name: 'Ask again' }).click();
			await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
			await expect(live).toHaveAttribute('data-streaming', 'true');
			await expect(content).toBeVisible();
			// The words come in until they overflow, and it stays at its end as they do.
			for (let i = 0; i < 60; i++) {
				// Overflowing at its full height, not on the way there as it opens.
				const full = await content.evaluate(
					(node) =>
						node.clientHeight >= parseFloat(getComputedStyle(node).maxHeight) - 1 &&
						node.scrollHeight > node.clientHeight + 16
				);
				if (full) break;
				await page.clock.runFor(200);
			}
			await expect(live).toHaveAttribute('data-streaming', 'true');
			// The pin follows the words a frame later.
			await expect
				.poll(async () => {
					await page.clock.runFor(16);
					return distanceToEnd(content);
				})
				.toBeLessThanOrEqual(8);

			// The reader scrolls up: the content stays there and the pill comes up.
			await content.evaluate((node) => node.scrollTo({ top: 0 }));
			const jump = live.getByRole('button', { name: 'Jump to latest' });
			await expect(jump).toBeVisible();
			// New words come in: the content does not follow them while the reader is up the text.
			await page.clock.runFor(600);
			expect(await content.evaluate((node) => node.scrollTop)).toBeLessThan(8);

			// Its clock held, the page cannot report the pill stable: the press goes straight to it.
			await jump.dispatchEvent('click');
			await expect(jump).toHaveCount(0);
			await expect.poll(() => distanceToEnd(content)).toBeLessThanOrEqual(8);
			await page.clock.resume();
		});

		// Chromium holds `overscroll-behavior` on a box with nothing to scroll: a wheel or a finger
		// over text that fits did not move the page.
		test('text that fits lets the page scroll, and text that scrolls keeps the scroll', async ({
			page
		}) => {
			const pageTop = () =>
				page.evaluate(() => document.querySelector('.pane-scrollbar')!.scrollTop);
			const cdp = await page.context().newCDPSession(page);
			/** Scrolls down over the content, with the device's own input. */
			const scrollOver = async (content: Locator) => {
				await content.evaluate((node) =>
					node.scrollIntoView({ block: 'center', behavior: 'instant' })
				);
				const box = (await content.boundingBox())!;
				const x = box.x + box.width / 2;
				const y = box.y + box.height / 2;
				const before = await pageTop();
				if ('hasTouch' in device.use) {
					const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at: number) =>
						cdp.send('Input.dispatchTouchEvent', {
							type,
							touchPoints: type === 'touchEnd' ? [] : [{ x, y: at }]
						});
					await touch('touchStart', y);
					for (let step = 1; step <= 14; step++) {
						await touch('touchMove', y - (200 * step) / 14);
						await page.waitForTimeout(16);
					}
					// Held still before the lift: no momentum.
					await page.waitForTimeout(100);
					await touch('touchEnd', y - 200);
				} else {
					await page.mouse.move(x, y);
					await page.mouse.wheel(0, 200);
				}
				return before;
			};

			const short = demo(page, 'pneumococcal').content;
			await expect(short).toHaveAttribute('data-fits');
			const start = await scrollOver(short);
			await expect.poll(pageTop).toBeGreaterThan(start + 170);

			const { trigger, content, root } = demo(page, 'Hospital Italiano');
			await trigger.click();
			const steps = root.locator('[data-reasoning-step] [data-reasoning-step-trigger]');
			await steps.nth(0).click();
			await steps.nth(1).click();
			const blocks = root.locator('[data-reasoning-step-input], [data-reasoning-step-output]');
			for (const header of await blocks.locator('[data-reasoning-step-trigger]').all())
				await header.click();
			await expect(content).not.toHaveAttribute('data-fits');
			await content.evaluate((node) => (node.scrollTop = node.scrollHeight));
			const held = await scrollOver(content);
			// Time for the page to move, if the scroll got to it.
			await page.waitForTimeout(500);
			expect(await pageTop()).toBe(held);
		});

		test("a reader's toggle during the run beats the auto collapse", async ({ page }) => {
			test.setTimeout(120_000);
			const live = page.locator('[data-reasoning-root]').nth(1);
			const trigger = live.locator('[data-reasoning-trigger]');
			const again = page.getByRole('button', { name: 'Ask again' });
			await live.scrollIntoViewIfNeeded();
			// Untouched, the run opens it and closes it a second after it ends.
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			await expect(live).not.toHaveAttribute('data-streaming', { timeout: 30_000 });
			await expect(trigger).toHaveAttribute('aria-expanded', 'false', { timeout: 3000 });
			await expect(trigger).toHaveText(/Thought for\s*\d+s/);

			// Again, and the reader closes it and opens it during the run: it stays open after.
			await again.click();
			await expect(live).toHaveAttribute('data-streaming', 'true');
			await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
			await expect(live).toHaveAttribute('data-streaming', 'true');
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			await trigger.click({ force: true });
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await trigger.click({ force: true });
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
			await page.clock.resume();
			await expect(live).not.toHaveAttribute('data-streaming', { timeout: 30_000 });
			await page.waitForTimeout(1800);
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');
		});
	});
}

test.describe('the content and its line', () => {
	test.beforeEach(async ({ page }) => {
		test.setTimeout(90_000);
		await page.goto(PAGE);
		await expect(page.locator('[data-shimmer-text][data-text]').first()).toBeAttached({
			timeout: 45_000
		});
	});

	// A scrollbar flashed while the height eased behind a step that opened, and the words
	// reflowed under it. And "Jump to latest" covered a finished text opened at its top.
	test('text that fits draws no bar, and a finished text that scrolls offers no jump', async ({
		page
	}) => {
		const { trigger, content, root } = demo(page, 'Hospital Italiano');
		await trigger.click();
		await expect(content).toHaveCSS('overflow-y', 'hidden');
		const steps = root.locator('[data-reasoning-step] [data-reasoning-step-trigger]');
		await steps.nth(0).click();
		await steps.nth(1).click();
		const blocks = root.locator('[data-reasoning-step-input], [data-reasoning-step-output]');
		for (const header of await blocks.locator('[data-reasoning-step-trigger]').all())
			await header.click();
		// Past its tallest height it scrolls, at its top, with nothing over the text.
		await expect(content).toHaveCSS('overflow-y', 'auto');
		await expect.poll(() => distanceToEnd(content)).toBeGreaterThan(8);
		await expect(content).not.toHaveAttribute('data-at-bottom');
		await expect(root.getByRole('button', { name: 'Jump to latest' })).toHaveCount(0);
	});

	test('a step with no detail has no chevron and is not a stop for the Tab key', async ({
		page
	}) => {
		const { root } = demo(page, 'REFEPS');
		const steps = root.locator('[data-reasoning-step]');
		const bare = steps.nth(0).locator('[data-reasoning-step-trigger]');
		await expect(bare).toHaveAttribute('tabindex', '-1');
		await expect(bare.locator('svg').last()).toBeHidden();
		await expect(bare).toHaveCSS('pointer-events', 'none');
		const full = steps.nth(1).locator('[data-reasoning-step-trigger]').first();
		await expect(full).not.toHaveAttribute('tabindex', '-1');
		await expect(full.locator('svg').last()).toBeVisible();
	});

	test("a running step's time stands in the same column as a done one's", async ({ page }) => {
		const { root } = demo(page, 'REFEPS');
		const steps = root.locator('[data-reasoning-step]');
		await steps.nth(1).getByRole('button', { name: 'Retry' }).click();
		await expect(steps.nth(1)).toHaveAttribute('data-status', 'running');
		const end = async (index: number) => {
			const box = (await steps.nth(index).locator('[data-shimmer-elapsed]').boundingBox())!;
			return box.x + box.width;
		};
		expect(Math.abs((await end(1)) - (await end(0)))).toBeLessThanOrEqual(1);
	});

	test('a turn of the line never draws two labels, nor the chevron over the old one', async ({
		page
	}) => {
		const root = page.locator('[data-reasoning-root]').first();
		const trigger = root.locator('[data-reasoning-trigger]');
		for (const words of [/Checking the free slots/, /Thought for/]) {
			const frames = await trigger.evaluate(async (element) => {
				const button = [...document.querySelectorAll('button')].find(
					(candidate) => candidate.textContent?.trim() === 'Streaming'
				)!;
				const read = () => {
					const seen = (node: Element) => {
						let opacity = 1;
						for (let at: Element | null = node; at && at !== element; at = at.parentElement)
							opacity *= Number(getComputedStyle(at).opacity);
						return opacity;
					};
					const words = [
						...element.querySelectorAll(
							'[data-shimmer-text], span[data-shimmer-ghost]:not(.tabular-nums)'
						)
					]
						.filter((node) => seen(node) > 0.3)
						.map((node) => node.getBoundingClientRect().right);
					const chevron = element.querySelector(':scope > svg:not([data-shimmer-ghost])')!;
					return {
						words,
						chevron: seen(chevron) > 0.3 ? chevron.getBoundingClientRect().left : null
					};
				};
				const out: ReturnType<typeof read>[] = [];
				await new Promise<void>((done) => {
					const start = performance.now();
					button.click();
					const tick = () => {
						out.push(read());
						if (performance.now() - start < 600) requestAnimationFrame(tick);
						else done();
					};
					requestAnimationFrame(tick);
				});
				return out;
			});
			for (const frame of frames) {
				expect(frame.words.length).toBeLessThanOrEqual(1);
				if (frame.chevron !== null && frame.words.length)
					expect(frame.chevron).toBeGreaterThanOrEqual(frame.words[0] - 1);
			}
			await expect(trigger).toContainText(words);
		}
	});
});
