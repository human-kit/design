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
			await expect(step.locator('[data-reasoning-step-trigger]').first()).toContainText('Failed');
			const retry = step.getByRole('button', { name: 'Retry' });
			await retry.click();
			await expect(step).toHaveAttribute('data-status', 'running');
			await expect(retry).toHaveCount(0);
			// The retry left with the focus on it: the focus goes to the step, not to the body.
			await expect(step.locator('[data-reasoning-step-trigger]').first()).toBeFocused();
			await expect(step).toHaveAttribute('data-status', 'done', { timeout: 5000 });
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
