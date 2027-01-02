import { expect, test, type Locator, type Page } from '@playwright/test';

// A Scroll Edge shows only while the content goes on past it, keeps out of the way of the pointer
// and of assistive technology, and stands on the content with nothing around it that would make
// its blur see less than the page.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

test.use(phone);

/** How much of the effect of an edge is drawn: the opacity its panes and its wash stand at. */
const shown = (edge: Locator) =>
	edge.evaluate((root) => {
		// On touch half of the panes are not drawn at all.
		const parts = [...root.querySelectorAll(':scope > [data-scroll-edge-effect] > *')].filter(
			(part) => getComputedStyle(part).display !== 'none'
		);
		const values = parts.map((part) => {
			const css = getComputedStyle(part);
			return css.visibility === 'hidden' ? 0 : Number(css.opacity);
		});
		return Math.min(...values) === Math.max(...values) ? values[0] : Number.NaN;
	});

const fixed = (page: Page, side: string) =>
	page.locator(`[data-scroll-edge="${side}"][data-position="fixed"]`);

async function lab(page: Page, query = '') {
	await page.goto(`/lab/scroll-edge${query}`);
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
}

// A test that changes the DOM waits too: hydration would mount the page again over its change.
async function docs(page: Page) {
	await page.goto('/docs/components/scroll-edge');
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
}

const toEnd = (page: Page) => page.evaluate(() => window.scrollTo(0, 1e6));

test('each fixed edge shows only while the page goes on past it', async ({ page }) => {
	await lab(page);
	const top = fixed(page, 'top');
	const bottom = fixed(page, 'bottom');

	await expect.poll(() => shown(top)).toBe(0);
	await expect.poll(() => shown(bottom)).toBe(1);

	// Halfway into its last 2rem, it is half drawn: it follows the scroll, it does not switch.
	await page.evaluate(() => window.scrollTo(0, 16));
	await expect.poll(() => shown(top)).toBeCloseTo(0.5, 1);

	await page.evaluate(() => window.scrollTo(0, 800));
	await expect.poll(() => shown(top)).toBe(1);
	await expect.poll(() => shown(bottom)).toBe(1);

	await toEnd(page);
	await expect.poll(() => shown(top)).toBe(1);
	await expect.poll(() => shown(bottom)).toBe(0);
});

test('a sticky edge reads the box that scrolls around it', async ({ page }) => {
	await docs(page);
	const inbox = page.getByRole('region', { name: 'Inbox' });
	await inbox.scrollIntoViewIfNeeded();
	const top = inbox.locator('[data-scroll-edge="top"]');
	const bottom = inbox.locator('[data-scroll-edge="bottom"]');

	await expect.poll(() => shown(top)).toBe(0);
	await expect.poll(() => shown(bottom)).toBe(1);
	await inbox.evaluate((node) => (node.scrollTop = 1e6));
	await expect.poll(() => shown(top)).toBe(1);
	await expect.poll(() => shown(bottom)).toBe(0);

	// A box that stops overflowing shows neither, and picks the scroll up again when it grows back.
	const rows = await inbox.evaluateHandle((node) => [...node.querySelector('ul')!.children]);
	await inbox.evaluate((node) => node.querySelector('ul')!.replaceChildren());
	await expect.poll(() => shown(top)).toBe(0);
	await expect.poll(() => shown(bottom)).toBe(0);
	await inbox.evaluate((node, rows) => node.querySelector('ul')!.append(...rows), rows);
	await expect.poll(() => shown(bottom)).toBe(1);
});

test('a sideways row shows the edge it goes on past', async ({ page }) => {
	await docs(page);
	const days = page.getByRole('region', { name: 'Days' });
	await days.scrollIntoViewIfNeeded();
	const left = days.locator('[data-scroll-edge="left"]');
	const right = days.locator('[data-scroll-edge="right"]');

	await expect.poll(() => shown(left)).toBe(0);
	await expect.poll(() => shown(right)).toBe(1);
	await days.evaluate((node) => (node.scrollLeft = 1e6));
	await expect.poll(() => shown(left)).toBe(1);
	await expect.poll(() => shown(right)).toBe(0);
});

test('the effect ends with what the edge holds, unless `size` says otherwise', async ({ page }) => {
	const heights = (side: string) =>
		fixed(page, side).evaluate((root) => [
			root.getBoundingClientRect().height,
			root.querySelector('[data-scroll-edge-effect]')!.getBoundingClientRect().height
		]);

	await lab(page);
	for (const side of ['top', 'bottom']) {
		const [box, reach] = await heights(side);
		expect(box).toBeGreaterThan(0);
		expect(reach).toBe(box);
	}

	// Shorter than what it holds, longer than it, and a share of it.
	for (const [size, expected] of [
		['2rem', () => 32],
		['8rem', () => 128],
		['50%', (box: number) => box / 2]
	] as const) {
		await lab(page, `?size=${encodeURIComponent(size)}`);
		for (const side of ['top', 'bottom']) {
			await expect
				.poll(async () => {
					const [box, reach] = await heights(side);
					return reach - expected(box);
				})
				.toBe(0);
		}
	}
});

test('the pointer goes through the effect to the content, and reaches the controls', async ({
	page
}) => {
	await lab(page);
	await page.evaluate(() => window.scrollTo(0, 800));

	const hit = (x: number, y: number) =>
		page.evaluate(
			([x, y]) => {
				const element = document.elementFromPoint(x, y)!;
				if (element.closest('[data-scroll-edge-effect]')) return 'effect';
				if (element.closest('button')) return 'button';
				if (element.closest('li')) return 'content';
				return element.tagName;
			},
			[x, y]
		);

	const button = (await page.getByRole('button', { name: 'Filter' }).boundingBox())!;
	expect(await hit(button.x + button.width / 2, button.y + button.height / 2)).toBe('button');
	// Beside the button, inside the bar; and under the button, where the effect is still drawn.
	expect(await hit(button.x + button.width + 20, button.y + button.height / 2)).toBe('content');
	expect(await hit(20, button.y + button.height + 4)).toBe('content');

	const effect = fixed(page, 'top').locator('[data-scroll-edge-effect]');
	await expect(effect).toHaveAttribute('aria-hidden', 'true');
	await expect(effect.locator('a, button, input, [tabindex]')).toHaveCount(0);
});

// And the panes round with the frame: Chrome lets a backdrop blur spill past a rounded clip.
test('nothing between a pane and what scrolls cuts its backdrop off', async ({ page }) => {
	await page.goto('/docs/components/scroll-edge');
	const inbox = page.getByRole('region', { name: 'Inbox' });
	await inbox.scrollIntoViewIfNeeded();
	const roots = await inbox.locator('[data-pane="3"]').evaluateAll((panes) =>
		panes.map((pane) => {
			const found: string[] = [];
			for (let box = pane.parentElement; box; box = box.parentElement) {
				if (box.getAttribute('role') === 'region') break;
				const css = getComputedStyle(box);
				const cut = {
					opacity: css.opacity !== '1',
					filter: css.filter !== 'none',
					mask: css.maskImage !== 'none',
					backdrop: css.backdropFilter !== 'none',
					overflow: css.overflow !== 'visible',
					blend: css.mixBlendMode !== 'normal'
				};
				for (const [name, on] of Object.entries(cut)) if (on) found.push(name);
			}
			const css = getComputedStyle(pane);
			const outer = pane.closest('[data-scroll-edge="top"]')
				? [css.borderTopLeftRadius, css.borderBottomLeftRadius]
				: [css.borderBottomLeftRadius, css.borderTopLeftRadius];
			return { found, radius: outer };
		})
	);
	expect(roots).toEqual([
		{ found: [], radius: ['32px', '0px'] },
		{ found: [], radius: ['32px', '0px'] }
	]);
});

// Chrome on some Android phones ignores the mask of a backdrop blur: the whole reach then blurs at
// full strength up to a hard line. Each pane has to end by its own shape, in small steps.
for (const [pointer, device] of [
	['touch', phone],
	['a mouse', { viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false }]
] as const) {
	test.describe(`with ${pointer}`, () => {
		test.use(device);

		test('the blur grows in 3 steps, even where its masks are ignored', async ({ page }) => {
			await docs(page);
			for (const [name, sides] of [
				['Inbox', ['top', 'bottom']],
				['Days', ['left', 'right']]
			] as const) {
				for (const side of sides) {
					const panes = await page
						.getByRole('region', { name })
						.locator(`[data-scroll-edge="${side}"] [data-pane]`)
						.evaluateAll((nodes) =>
							nodes
								.filter((node) => getComputedStyle(node).display !== 'none')
								.map((node) => {
									const css = getComputedStyle(node);
									const sideways = !!node.closest(
										'[data-scroll-edge="left"], [data-scroll-edge="right"]'
									);
									const size = (box: Element) =>
										sideways ? (box as HTMLElement).offsetWidth : (box as HTMLElement).offsetHeight;
									// The clip ends the pane three blurs short of its box.
									const blur = Number.parseFloat(css.backdropFilter.slice(5));
									return {
										clip: css.clipPath,
										blur,
										reach: (size(node) - 3 * blur) / size(node.parentElement!)
									};
								})
						);
					expect(panes).toHaveLength(3);
					for (const pane of panes) {
						expect(pane.clip).toMatch(/^inset\(/);
					}
					for (const [i, pane] of panes.entries()) {
						const last = panes[i - 1] ?? { blur: 0, reach: 1 };
						expect(pane.blur).toBeGreaterThan(last.blur);
						expect(pane.reach).toBeLessThan(last.reach);
					}
					// The blur starts softly, and adds up to `blur` at the edge.
					expect(panes[0].blur).toBeLessThan(1);
					expect(Math.hypot(...panes.map((pane) => pane.blur))).toBeCloseTo(8, 1);
				}
			}
		});
	});
}

// A title stands on the content as far as some 70% of the way in. What passes under it must not be
// read through it, thus most of the blur has to reach that far. A bare edge starts it nearer.
test('under a title the blur reaches past what stands on it', async ({ page }) => {
	await lab(page);
	for (const side of ['top', 'bottom']) {
		const blur = await fixed(page, side)
			.locator('[data-pane]')
			.evaluateAll((panes) => {
				const reaching = panes.map((pane) => {
					const radius = Number.parseFloat(getComputedStyle(pane).backdropFilter.slice(5));
					// The clip ends the pane three blurs short of its box.
					const reach =
						((pane as HTMLElement).offsetHeight - 3 * radius) /
						(pane.parentElement as HTMLElement).offsetHeight;
					return reach >= 0.7 ? radius : 0;
				});
				return Math.hypot(...reaching);
			});
		expect(blur, `${side} edge, blur at 70% of its reach`).toBeGreaterThan(5);
	}
});

test('the playground offers a plain fade, which draws no blur', async ({ page }) => {
	await docs(page);
	const visits = page.getByRole('region', { name: 'Visits' });
	const panes = visits.locator('[data-pane]');
	await expect(panes).toHaveCount(6);
	// With nothing on it, an edge is short in both looks: no row is hidden for the sake of a title.
	const reach = (side: string) =>
		visits
			.locator(`[data-scroll-edge="${side}"] > [data-scroll-edge-effect]`)
			.evaluate((node) => (node as HTMLElement).offsetHeight);
	// About a tenth of what scrolls, between 20 and 40px: the box here is a short one.
	const short = await reach('top');
	expect(short).toBeGreaterThanOrEqual(20);
	expect(short).toBeLessThan(40);
	expect(await reach('bottom')).toBe(short);
	const settings = page.locator('[data-settings-list]').first();
	const amount = settings.getByRole('combobox', { name: 'Blur amount' });
	await expect(amount).toBeVisible();

	await settings.getByRole('combobox', { name: 'Variant' }).tap();
	await page.getByRole('option', { name: 'Fade' }).tap();
	await expect(panes).toHaveCount(0);
	// The amount belongs to the blur alone.
	await expect(amount).toHaveCount(0);

	expect(await reach('top')).toBe(short);
	expect(await reach('bottom')).toBe(short);

	// It follows the scroll as the blur does.
	await expect.poll(() => shown(visits.locator('[data-scroll-edge="top"]'))).toBe(0);
	await expect.poll(() => shown(visits.locator('[data-scroll-edge="bottom"]'))).toBe(1);
	await visits.evaluate((node) => (node.scrollTop = 150));
	await expect.poll(() => shown(visits.locator('[data-scroll-edge="top"]'))).toBe(1);
});

test('with reduced transparency or forced colours the wash stands alone', async ({ page }) => {
	await lab(page);
	const top = fixed(page, 'top');
	const pane = top.locator('[data-pane="3"]');
	const wash = top.locator('[data-wash]');
	await expect(pane).toHaveCSS('display', 'block');

	await page.emulateMedia({ forcedColors: 'active' });
	await expect(pane).toHaveCSS('display', 'none');
	await expect(wash).toHaveCSS('display', 'block');
	// A gradient is dropped there, thus the wash has to be a colour.
	await expect(wash).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await expect(wash).toHaveCSS('background-image', 'none');
	await page.emulateMedia({ forcedColors: 'none' });

	const session = await page.context().newCDPSession(page);
	await session.send('Emulation.setEmulatedMedia', {
		features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }]
	});
	await expect(pane).toHaveCSS('display', 'none');
	await expect(wash).toHaveCSS('display', 'block');
});

test('without scroll-driven animations the component says what is past the edge', async ({
	page
}) => {
	await page.addInitScript(() => {
		const supports = CSS.supports.bind(CSS);
		CSS.supports = ((...args: [string, string?]) =>
			args[0].startsWith('animation-timeline')
				? false
				: supports(...(args as [string]))) as typeof CSS.supports;
	});
	await lab(page);
	const top = fixed(page, 'top');
	const bottom = fixed(page, 'bottom');

	await expect(top).toHaveAttribute('data-more', 'false');
	await expect(bottom).toHaveAttribute('data-more', 'true');
	await toEnd(page);
	await expect(top).toHaveAttribute('data-more', 'true');
	await expect(bottom).toHaveAttribute('data-more', 'false');
});

test.describe('with no script', () => {
	test.use({ javaScriptEnabled: false });

	test('the server page already has the edges, and the scroll drives them', async ({ page }) => {
		await page.goto('/lab/scroll-edge');
		await expect.poll(() => shown(fixed(page, 'top'))).toBe(0);
		await expect.poll(() => shown(fixed(page, 'bottom'))).toBe(1);

		await page.goto('/docs/components/scroll-edge');
		const inbox = page.getByRole('region', { name: 'Inbox' });
		await expect.poll(() => shown(inbox.locator('[data-scroll-edge="top"]'))).toBe(0);
		await expect.poll(() => shown(inbox.locator('[data-scroll-edge="bottom"]'))).toBe(1);
	});
});

// Under a squircle clip Chrome drops the mask of a backdrop blur, or the blur with it. Compared as
// drawn: the middle of the top edge, away from the corners, looks the same with round ones.
for (const [name, path, region] of [
	['a card', '/lab/scroll-edge?in=card', '[data-host]'],
	['a dialog', '/lab/scroll-edge?in=dialog', '[data-host]'],
	[
		'a clipping card around a list',
		'/docs/components/scroll-edge',
		'[role="region"][aria-label="Inbox"]'
	]
] as const) {
	test(`the squircle leaves the blur of ${name} as it was`, async ({ page }) => {
		await page.goto(path);
		await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
		const host = page.locator(region);
		// The top of it on the screen, where the picture is taken.
		await host.evaluate((node) => node.scrollIntoView({ block: 'start' }));
		await host.evaluate((node) => {
			const all = [node, ...node.querySelectorAll('*')];
			all.find(
				(box) =>
					box.scrollHeight > box.clientHeight + 40 &&
					/auto|scroll/.test(getComputedStyle(box).overflowY)
			)!.scrollTop = 137;
		});

		// The layer the fix gives the box smooths its text in grey: a layer under the rows does the
		// same in both pictures.
		await page.addStyleTag({ content: '[data-scroll-edge] ~ ul { will-change: transform }' });

		const picture = async (corners: string) => {
			await page.evaluate((value) => (document.documentElement.dataset.corners = value), corners);
			// Past the dialog's way in, and the frames the new corners take.
			await page.waitForTimeout(600);
			const box = (await host.boundingBox())!;
			const shot = await page.screenshot({
				clip: { x: box.x + 72, y: box.y + 8, width: box.width - 144, height: 56 }
			});
			return shot.toString('base64');
		};
		const round = await picture('default');
		const squircle = await picture('squircle');

		/** The share of pixels that differ by more than what antialiasing moves. */
		const changed = await page.evaluate(
			async (shots) => {
				const [a, b] = await Promise.all(
					shots.map(async (shot) => {
						const image = new Image();
						image.src = `data:image/png;base64,${shot}`;
						await image.decode();
						const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
						context.drawImage(image, 0, 0);
						return context.getImageData(0, 0, image.width, image.height).data;
					})
				);
				let count = 0;
				for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i + 1] - b[i + 1]) > 8) count++;
				return count / (a.length / 4);
			},
			[round, squircle]
		);
		expect(changed).toBeLessThan(0.005);
	});
}

test('on touch the wash is one gradient, with no mask to cut it out', async ({ page }) => {
	await lab(page);
	const wash = fixed(page, 'top').locator('[data-wash]');
	await expect(wash).toHaveCSS('mask-image', 'none');
	await expect(wash).toHaveCSS('background-image', /^linear-gradient/);
});

test.describe('over what does not scroll', () => {
	test.use({ javaScriptEnabled: false });

	test('`show="always"` draws the edges from the server page on', async ({ page }) => {
		await page.goto('/lab/scroll-edge/canvas');
		for (const side of ['top', 'bottom']) {
			const edge = page.locator(`[data-scroll-edge="${side}"]`);
			await expect(edge).toHaveAttribute('data-show', 'always');
			await expect.poll(() => shown(edge)).toBe(1);
		}
	});
});

test('under the squircle an edge over a canvas does not cover it', async ({ page }) => {
	await page.goto('/lab/scroll-edge/canvas');
	await page.evaluate(() => (document.documentElement.dataset.corners = 'squircle'));
	const holder = page.locator('[data-scroll-edge="bottom"]').locator('..');
	await expect(holder).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('under the squircle a glass dialog stays glass behind its edges', async ({ page }) => {
	await page.goto('/lab/scroll-edge?in=dialog&corners=squircle');
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
	const edge = page.locator('[data-host] [data-scroll-edge="top"]');
	const holder = edge.locator('..');
	await expect(holder).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await page.evaluate(() => (document.documentElement.dataset.material = 'glass'));
	await expect(holder).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await expect(edge.locator('[data-pane]:visible')).toHaveCount(0);
});
