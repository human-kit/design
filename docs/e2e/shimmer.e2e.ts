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

test('the stop is one calm crossfade: one label at a time, nothing slides, at rest in 400ms', async ({
	page
}) => {
	const { root } = thinking(page);
	await expect(root.locator('[data-shimmer-text]')).toHaveAttribute('data-text', 'Thinking');
	// Every frame from the click on, read in the page so no frame is missed.
	const frames = await root.evaluate(async (element) => {
		const button = [...document.querySelectorAll('button')].find(
			(candidate) => candidate.textContent?.trim() === 'Finish'
		)!;
		const ids = new Map<Element, number>();
		const idOf = (node: Element) => {
			if (!ids.has(node)) ids.set(node, ids.size + 1);
			return ids.get(node)!;
		};
		// The opacity the eye gets: the element's and its ancestors' up to the line.
		const seen = (node: Element) => {
			let opacity = 1;
			for (let at: Element | null = node; at && at !== element.parentElement; at = at.parentElement)
				opacity *= Number(getComputedStyle(at).opacity);
			return opacity;
		};
		const place = (node: Element) =>
			node.getBoundingClientRect().left - element.getBoundingClientRect().left;
		const read = (t: number) => {
			const text = element.querySelector('[data-shimmer-text]')!;
			const words = [
				...element.querySelectorAll('[data-shimmer-text], [data-shimmer-ghost]:not(.tabular-nums)')
			];
			const counts = [
				...element.querySelectorAll('[data-shimmer-elapsed], [data-shimmer-ghost].tabular-nums')
			];
			return {
				t,
				words: words.map((node) => ({ id: idOf(node), x: place(node), opacity: seen(node) })),
				counts: counts.map((node) => ({ id: idOf(node), x: place(node), opacity: seen(node) })),
				color: getComputedStyle(text).color,
				band: getComputedStyle(text, '::after').opacity,
				ghosts: element.querySelectorAll('[data-shimmer-ghost]').length,
				settled: element.hasAttribute('data-settled')
			};
		};
		const out = [read(0)];
		await new Promise<void>((done) => {
			requestAnimationFrame((start) => {
				button.click();
				const tick = (now: number) => {
					out.push(read(now - start));
					if (now - start < 700) requestAnimationFrame(tick);
					else done();
				};
				requestAnimationFrame(tick);
			});
		});
		return out;
	});

	// Never two labels legible at once: the old one is gone before the new one shows.
	for (const frame of frames) {
		expect(frame.words.filter((word) => word.opacity > 0.3).length).toBeLessThanOrEqual(1);
	}
	// Nothing slides: each label and each count stays where it is for as long as it can be seen. A
	// part that went unseen (its copy standing in for it) may come back elsewhere: that is the
	// crossfade, not a slide.
	for (const kind of ['words', 'counts'] as const) {
		const first = new Map<number, number>();
		for (const frame of frames) {
			for (const { id, x, opacity } of frame[kind]) {
				if (opacity < 0.05) {
					first.delete(id);
					continue;
				}
				if (!first.has(id)) first.set(id, x);
				expect(Math.abs(x - first.get(id)!)).toBeLessThanOrEqual(1);
			}
		}
	}

	const sameColor = (a: string, b: string) =>
		a.replace(/oklch|oklab/, '') === b.replace(/oklch|oklab/, '');
	const muted = frames[0].color;
	const ink = frames[frames.length - 1].color;
	expect(sameColor(muted, ink)).toBe(false);
	// The ink turns as the new words come in, through shades between the two.
	expect(
		frames.some((frame) => !sameColor(frame.color, muted) && !sameColor(frame.color, ink))
	).toBe(true);

	// And all of it is at rest within 400ms: no copy left, the band gone, the words whole and inked.
	const still = (frame: (typeof frames)[number]) =>
		frame.settled &&
		frame.ghosts === 0 &&
		frame.band === '0' &&
		sameColor(frame.color, ink) &&
		frame.words.every((word) => word.opacity === 1) &&
		frame.counts.every((count) => count.opacity === 1);
	const rest = frames.findIndex((_, index) => frames.slice(index).every(still));
	expect(rest).toBeGreaterThan(0);
	expect(frames[rest].t).toBeLessThanOrEqual(400);
});

test('the crossfade keeps its time with the values a minifier writes', async ({ page }) => {
	const { root } = thinking(page);
	await expect(root.locator('[data-shimmer-text]')).toHaveAttribute('data-text', 'Thinking');
	const timings = await root.evaluate(async (element) => {
		// As the built CSS has them: `.12s` for `120ms`. A dev server leaves them as written.
		const root = element as HTMLElement;
		root.style.setProperty('--shimmer-out', '.12s');
		root.style.setProperty('--shimmer-in', '.18s');
		[...document.querySelectorAll('button')]
			.find((candidate) => candidate.textContent?.trim() === 'Finish')!
			.click();
		await Promise.resolve();
		const timing = (part: string) => {
			const effect = root.querySelector(part)!.getAnimations()[0]?.effect;
			const { duration, delay } = effect?.getTiming() ?? {};
			return { duration, delay };
		};
		return { out: timing('[data-shimmer-ghost]'), in: timing('[data-shimmer-text]') };
	});
	expect(timings.out).toEqual({ duration: 120, delay: 0 });
	expect(timings.in).toEqual({ duration: 180, delay: 120 });
});

/**
 * Every frame from a press of the playground's Active switch: each label on the line, copies too,
 * with the opacity the eye gets and where it stands on screen.
 */
function pressActive(line: Locator) {
	return line.evaluate(async (element) => {
		const button = [...document.querySelectorAll('button')].find(
			(candidate) => candidate.textContent?.trim() === 'Active'
		)!;
		const ids = new Map<Element, number>();
		const read = () =>
			[
				...element.querySelectorAll(
					'[data-shimmer-text], [data-shimmer-label], [data-shimmer-ghost]'
				)
			].map((node) => {
				if (!ids.has(node)) ids.set(node, ids.size);
				let opacity = 1;
				for (let at: Element | null = node; at && at !== element; at = at.parentElement)
					opacity *= Number(getComputedStyle(at).opacity);
				return { id: ids.get(node)!, x: node.getBoundingClientRect().left, opacity };
			});
		const frames = [read()];
		await new Promise<void>((done) => {
			const start = performance.now();
			button.click();
			const tick = () => {
				frames.push(read());
				if (performance.now() - start < 600) requestAnimationFrame(tick);
				else done();
			};
			requestAnimationFrame(tick);
		});
		return frames;
	});
}

/** One label legible at a time, and each one stays where it is for as long as it is seen. */
function expectOneStillLabel(frames: Awaited<ReturnType<typeof pressActive>>) {
	const seenAt = new Map<number, number>();
	for (const frame of frames) {
		expect(frame.filter((label) => label.opacity > 0.3).length).toBeLessThanOrEqual(1);
		for (const { id, x, opacity } of frame) {
			if (opacity < 0.05) {
				seenAt.delete(id);
				continue;
			}
			if (!seenAt.has(id)) seenAt.set(id, x);
			expect(Math.abs(x - seenAt.get(id)!)).toBeLessThanOrEqual(1);
		}
	}
}

// The playground centers its line, so words of another width move it: the case where a copy of
// the old words could slide, and where the preview's own morph could draw both labels at once.
test('in a centered line the old words stay put and never show with the new ones', async ({
	page
}) => {
	const line = page.locator('[data-shimmer-root]').first();
	await expect(line.locator('[data-shimmer-text]')).toHaveText('Thinking');
	expectOneStillLabel(await pressActive(line));
	await expect(line.locator('[data-shimmer-text]')).toHaveText('Thought for');
	expectOneStillLabel(await pressActive(line));
	await expect(line.locator('[data-shimmer-text]')).toHaveText('Thinking');
});

test('cycling labels that start again cross with the last one, never over it', async ({ page }) => {
	const line = page.locator('[data-shimmer-root]').first();
	await page.getByRole('combobox', { name: /^Words/ }).click();
	await page.getByRole('option', { name: 'Cycling labels' }).click();
	const status = line.locator('[data-shimmer-status]');
	await expect(status).toHaveAttribute('data-index', '1', { timeout: 8000 });
	await pressActive(line);
	await expect(line).toHaveAttribute('data-settled', 'true', { timeout: 3000 });
	expectOneStillLabel(await pressActive(line));
	await expect(status).toHaveAttribute('data-index', '0');
});

test('a label longer than its line ends in an ellipsis, its sweep with it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const text = page.locator('[data-shimmer-root]').first().locator('[data-shimmer-text]');
	await text.evaluate((element) => {
		const words = 'Searching the clinical histories of every patient of Rosario and Córdoba';
		element.textContent = words;
		element.setAttribute('data-text', words);
	});
	const fit = await text.evaluate((element) => {
		// The first box around the line: the playground wraps it in a `display: contents` one.
		let room = element.closest('[data-shimmer-root]')!.parentElement!;
		while (getComputedStyle(room).display === 'contents') room = room.parentElement!;
		return {
			right: element.getBoundingClientRect().right,
			room: room.getBoundingClientRect().right,
			cut: element.scrollWidth > element.clientWidth,
			ends: getComputedStyle(element).textOverflow,
			sweep: getComputedStyle(element, '::after').textOverflow
		};
	});
	expect(fit.right).toBeLessThanOrEqual(fit.room + 0.5);
	expect(fit).toMatchObject({ cut: true, ends: 'ellipsis', sweep: 'ellipsis' });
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

// A label longer than its line is cut at its end, in the direction of its own words.
test('a cut label reads from its start, whatever way the page reads', async ({ page }) => {
	// With reduced motion a Status holds its label, so it is not replaced while it is measured.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.reload();
	await expect(page.locator('[data-shimmer-text][data-text]').first()).toBeAttached({
		timeout: 45_000
	});
	const labels = [
		page.locator('[data-shimmer-root] [data-shimmer-text]').first(),
		page.locator('[data-shimmer-root] [data-shimmer-label]').first()
	];
	// How far the first letter is inside the box of the label: under 0, it is cut off.
	const start = (node: Element) => {
		const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
		let text = walker.nextNode()!;
		while (!text.textContent?.trim()) text = walker.nextNode()!;
		const range = document.createRange();
		range.setStart(text, 0);
		range.setEnd(text, 1);
		const [letter, box] = [range.getBoundingClientRect(), node.getBoundingClientRect()];
		return getComputedStyle(node).direction === 'rtl'
			? box.right - letter.right
			: letter.left - box.left;
	};
	for (const label of labels) {
		await label.evaluate((node) => {
			node.closest<HTMLElement>('[data-shimmer-root]')!.style.width = '7rem';
		});
	}
	for (const [reading, words, own] of [
		['rtl', 'Comparing the lab results of August', 'ltr'],
		['ltr', 'משווה את תוצאות המעבדה של אוגוסט', 'rtl']
	]) {
		await page.evaluate((dir) => (document.documentElement.dir = dir), reading);
		for (const label of labels) {
			await label.evaluate((node, value) => {
				const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
				let text = walker.nextNode()!;
				while (!text.textContent?.trim()) text = walker.nextNode()!;
				text.textContent = value;
			}, words);
			await expect(label).toHaveCSS('direction', own);
			expect(await label.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeGreaterThan(0);
			expect(await label.evaluate(start)).toBeGreaterThan(-0.5);
		}
	}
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
