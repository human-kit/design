import { expect, test, type Locator, type Page } from '@playwright/test';

// The Shimmer's sweep is a copy of the words in `::after`, crossed by a band of ink. It moves
// while the work runs, rests once the pass in progress ends, is not drawn at all with reduced
// motion, and is never read: a screen reader hears each label once.

const PAGE = '/docs/components/shimmer';

/** The line of the "An agent thinking" demo, with its button. */
function thinking(page: Page) {
	const demo = page.locator('[data-shimmer-root]').filter({ hasText: /Thinking|Thought for/ });
	return {
		root: demo.filter({ has: page.locator('[data-shimmer-indicator]') }).first(),
		toggle: page.getByRole('button', { name: /Finish|Ask again/ })
	};
}

/** The sweep of a part: its `::after` animation and where its band stands. */
function sweepOf(text: Locator) {
	return text.evaluate((element) => {
		const animation = element
			.getAnimations({ subtree: true })
			.find(
				(a) =>
					(a as CSSAnimation).animationName === 'shimmer-sweep' &&
					(a.effect as KeyframeEffect).pseudoElement === '::after'
			);
		const style = getComputedStyle(element, '::after');
		return {
			state: animation?.playState ?? null,
			position: style.backgroundPosition,
			display: style.display,
			opacity: style.opacity
		};
	});
}

test.beforeEach(async ({ page }) => {
	// A cold dev server compiles the page on its first visit: give the hydration room.
	test.setTimeout(60_000);
	await page.goto(PAGE);
	// The primitive copies the words into `data-text` once it has hydrated.
	await expect(page.locator('[data-shimmer-text][data-text]').first()).toBeAttached({
		timeout: 45_000
	});
});

test('the sweep moves across the words while the work runs', async ({ page }) => {
	const { root } = thinking(page);
	const text = root.locator('[data-shimmer-text]');
	await expect(root).toHaveAttribute('data-active', 'true');
	const first = await sweepOf(text);
	expect(first.state).toBe('running');
	expect(first.display).toBe('block');
	await page.waitForTimeout(300);
	const later = await sweepOf(text);
	expect(later.position).not.toBe(first.position);
});

test('the sweep stops and the words settle into the ink when the work ends', async ({ page }) => {
	const { root, toggle } = thinking(page);
	const text = root.locator('[data-shimmer-text]');
	const muted = await root.evaluate((element) => getComputedStyle(element).color);
	await toggle.click();
	// The pass in progress ends first: at most one duration.
	await expect(root).toHaveAttribute('data-settled', 'true', { timeout: 3000 });
	await expect(text).toHaveText('Thought for');
	await expect.poll(async () => (await sweepOf(text)).opacity).toBe('0');
	expect((await sweepOf(text)).state).toBe('paused');
	await expect
		.poll(() => root.evaluate((element) => getComputedStyle(element).color))
		.not.toBe(muted);
	// The seconds come back to a screen reader, read once with the line.
	await expect(root.locator('[data-shimmer-elapsed]')).not.toHaveAttribute('aria-hidden');

	// Asked again, it sweeps again.
	await toggle.click();
	await expect(root).not.toHaveAttribute('data-settled');
	await expect.poll(async () => (await sweepOf(text)).state).toBe('running');
});

test('the stop is composed: the ink eases, the width glides and it all settles in 600ms', async ({
	page
}) => {
	const { root } = thinking(page);
	await expect(root.locator('[data-shimmer-text]')).toHaveAttribute('data-text', 'Thinking');
	// Every frame from the click on, read in the page so no frame is missed.
	const frames = await root.evaluate(async (element) => {
		const text = element.querySelector('[data-shimmer-text]')!;
		const button = [...document.querySelectorAll('button')].find(
			(candidate) => candidate.textContent?.trim() === 'Finish'
		)!;
		const read = (t: number) => ({
			t,
			color: getComputedStyle(text).color,
			width: element.getBoundingClientRect().width,
			band: getComputedStyle(text, '::after').opacity,
			settled: element.hasAttribute('data-settled')
		});
		const out = [read(0)];
		await new Promise<void>((done) => {
			requestAnimationFrame((start) => {
				button.click();
				const tick = (now: number) => {
					out.push(read(now - start));
					if (now - start < 900) requestAnimationFrame(tick);
					else done();
				};
				requestAnimationFrame(tick);
			});
		});
		return out;
	});

	const muted = frames[0].color;
	const last = frames[frames.length - 1];
	const ink = last.color;
	const sameColor = (a: string, b: string) =>
		a.replace(/oklch|oklab/, '') === b.replace(/oklch|oklab/, '');
	expect(sameColor(muted, ink)).toBe(false);
	// The ink passes through at least one shade between the muted ink and the ink.
	const between = frames.filter(
		(frame) => !sameColor(frame.color, muted) && !sameColor(frame.color, ink)
	);
	expect(between.length).toBeGreaterThan(0);
	// The width glides: no frame moves it more than a few pixels.
	for (let i = 1; i < frames.length; i++) {
		expect(Math.abs(frames[i].width - frames[i - 1].width)).toBeLessThanOrEqual(6);
	}
	// And all of it is at rest within 600ms: settled, the band gone, the ink and the width final.
	const rest = frames.findIndex((frame, index) =>
		frames
			.slice(index)
			.every(
				(later) =>
					later.settled &&
					later.band === '0' &&
					sameColor(later.color, ink) &&
					Math.abs(later.width - last.width) < 0.5
			)
	);
	expect(rest).toBeGreaterThan(0);
	expect(frames[rest].t).toBeLessThanOrEqual(600);
});

test('the copy of the words is not read: each label is announced once', async ({ page }) => {
	const { root } = thinking(page);
	// The seconds are hidden while they count, thus the line reads its words alone.
	await expect(root).toMatchAriaSnapshot('- status: Thinking');
	const search = page
		.locator('[data-shimmer-root]')
		.filter({ has: page.locator('[data-shimmer-status]') })
		.first();
	await expect(search).toMatchAriaSnapshot('- status: Searching the patients of Rosario');
	const thought = page.locator('[data-shimmer-root]').filter({ hasText: '12s' });
	await expect(thought).toMatchAriaSnapshot('- status: Thought for 12s');
	// And the copy is there to be drawn, with an empty alternative.
	const content = await root
		.locator('[data-shimmer-text]')
		.evaluate((element) => getComputedStyle(element, '::after').content);
	expect(content).toBe('"Thinking" / ""');
});

test('the root is not busy: aria-busy is on the region the work fills', async ({ page }) => {
	const { root } = thinking(page);
	await expect(root).not.toHaveAttribute('aria-busy');
	await expect(page.locator('article[aria-busy="true"]')).toContainText('Thinking');
});

test.describe('with reduced motion', () => {
	test('there is no sweep, and the labels hold still', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.reload();
		await expect(page.locator('[data-shimmer-text][data-text]').first()).toBeAttached({
			timeout: 45_000
		});
		const { root } = thinking(page);
		const text = root.locator('[data-shimmer-text]');
		await expect(root).toHaveAttribute('data-reduced-motion', 'true');
		await expect.poll(async () => (await sweepOf(text)).display).toBe('none');
		expect((await sweepOf(text)).state).toBeNull();
		const running = await page.evaluate(
			() =>
				document
					.getAnimations()
					.filter((a) => /^shimmer-/.test((a as CSSAnimation).animationName ?? ''))
					.filter((a) => a.playState === 'running').length
		);
		expect(running).toBe(0);
		const status = page.locator('[data-shimmer-status]').first();
		await page.waitForTimeout(3300);
		await expect(status).toHaveAttribute('data-index', '0');
	});
});

test('the words are in the server HTML, settled where the run has ended', async ({ request }) => {
	const html = await (await request.get(PAGE)).text();
	expect(html).toMatch(/data-shimmer-text="true"[^>]*>(<!---->)?Thinking/);
	expect(html).toMatch(/data-text="Searching the patients of Rosario"/);
	expect(html).toMatch(
		/data-settled="true"[^>]*role="status"[\s\S]{0,1200}Thought for[\s\S]{0,600}>12s</
	);
});
