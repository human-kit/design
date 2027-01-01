import { expect, test, type Locator, type Page } from '@playwright/test';

// The two rails of the docs, as an ordinary user of the kit. On a phone they are drawers with a
// header, a body and a footer, whose body runs under the other two by itself; on a desktop they run
// under the header of the docs, with a bare Scroll Edge at each end. Rows blur away there, and on
// glass they are masked away instead.

async function visit(page: Page, path: string, flags = '{}') {
	await page.addInitScript((value) => localStorage.setItem('theme-flags', value), flags);
	await page.goto(path);
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
}

/** Waits for the drawer to have come in. Its scroll's own animations stay. */
const settled = (page: Page) =>
	page.getByRole('dialog').evaluate((node) =>
		Promise.all(
			node
				.getAnimations({ subtree: true })
				.filter(
					(animation) =>
						animation.timeline instanceof DocumentTimeline &&
						animation.effect!.getTiming().iterations !== Infinity
				)
				.map((animation) => animation.finished)
		)
	);

/**
 * The largest difference of a channel between two pictures of one size. A blur behind a pane comes
 * out a level apart from one frame to the next.
 */
const apart = (page: Page, a: Buffer, b: Buffer) =>
	page.evaluate(
		async (sources) => {
			const [first, second] = await Promise.all(
				sources.map(async (source) => {
					const image = new Image();
					image.src = `data:image/png;base64,${source}`;
					await image.decode();
					const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
					context.drawImage(image, 0, 0);
					return context.getImageData(0, 0, image.width, image.height).data;
				})
			);
			return first.reduce((most, value, i) => Math.max(most, Math.abs(value - second[i])), 0);
		},
		[a.toString('base64'), b.toString('base64')]
	);

/** What is drawn by the edges of `scroller`: each part's kind, where it shows. */
const drawn = (scroller: Locator) =>
	scroller.evaluate((node) =>
		[...node.querySelectorAll<HTMLElement>('[data-scroll-edge-effect] > *')]
			.filter((part) => part.offsetParent && getComputedStyle(part).visibility === 'visible')
			.map((part) => (part.dataset.pane ? 'blur' : 'wash'))
	);

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true });

	const drawers = [
		{ button: 'Open the navigation', title: 'Navigation' },
		{ button: 'On this page', title: 'On this page' }
	];

	async function open(
		page: Page,
		button: string,
		flags?: string,
		path = '/docs/components/reasoning'
	) {
		await visit(page, path, flags);
		await page.getByRole('button', { name: button }).tap();
		await expect(page.getByRole('dialog')).toBeVisible();
		return page.getByRole('dialog').locator('[data-drawer-body]');
	}

	// For the pictures: a page with nothing moving behind the glass, short enough that both lists
	// scroll.
	async function openStill(page: Page, button: string, flags: string) {
		await page.setViewportSize({ width: 390, height: 420 });
		const body = await open(page, button, flags, '/docs/touch');
		await settled(page);
		return body;
	}

	for (const { button, title } of drawers) {
		test(`${button}: the rows reach the panel's own edges`, async ({ page }) => {
			// Short enough that both lists scroll: one that fits has no edges.
			await page.setViewportSize({ width: 390, height: 340 });
			const body = await open(page, button);
			await expect(page.getByRole('dialog')).toHaveAccessibleName(title);
			await body.evaluate((node) => node.scrollTo(0, 60));
			const gaps = () =>
				body.evaluate((node) => {
					const dialog = node.closest('[role=dialog]')!;
					const panel = dialog.getBoundingClientRect();
					return ['top', 'bottom'].map((side) => {
						const effect = dialog
							.querySelector(`[data-scroll-edge="${side}"] > [data-scroll-edge-effect]`)!
							.getBoundingClientRect();
						return Math.round(Math.abs(effect[side as 'top' | 'bottom'] - panel[side as 'top']));
					});
				});
			await expect.poll(gaps).toEqual([0, 0]);
		});

		test(`${button}: no row is hidden at either end`, async ({ page }) => {
			const body = await open(page, button);
			// The first row against the title's foot, the last against the foot's top.
			const hidden = (end: 'start' | 'end') =>
				body.evaluate((node, end) => {
					node.scrollTo(0, end === 'start' ? 0 : node.scrollHeight);
					const rows = node.querySelectorAll('nav li a');
					const float = node.parentElement!.querySelector(
						`:scope > [data-floats="${end === 'start' ? 'top' : 'bottom'}"]`
					);
					return end === 'start'
						? rows[0].getBoundingClientRect().top < float!.getBoundingClientRect().bottom
						: rows[rows.length - 1].getBoundingClientRect().bottom >
								(float ?? node).getBoundingClientRect()[float ? 'top' : 'bottom'];
				}, end);
			await expect.poll(() => hidden('start')).toBe(false);
			await expect.poll(() => hidden('end')).toBe(false);
		});

		for (const flags of ['{"material":"glass"}', '{"material":"glass","corners":"squircle"}']) {
			test(`${button}: on ${flags} nothing is painted on the pane`, async ({ page }) => {
				const body = await openStill(page, button, flags);
				await body.evaluate((node) => node.scrollTo(0, 97));
				const dialog = page.getByRole('dialog');
				await expect.poll(() => drawn(dialog)).toEqual([]);
				await expect(body).not.toHaveCSS('mask-image', 'none');

				// With the rows and every word out of sight the panel is the pane alone, with or without
				// the edges. The words of the title and the foot would differ too: what is layered under
				// them changes how their edges are smoothed, by a shade, and that is no paint on the pane.
				await page.addStyleTag({
					content:
						'[role=dialog] :is(nav, [data-floats] > *, [data-drawer-close] > *) { visibility: hidden }'
				});
				const edged = await dialog.screenshot();
				await dialog.evaluate((node) =>
					node.querySelectorAll(':scope > [data-scroll-edge]').forEach((edge) => edge.remove())
				);
				expect(await apart(page, edged, await dialog.screenshot())).toBeLessThanOrEqual(1);
			});

			test(`${button}: on ${flags} no row shows behind what floats`, async ({ page }) => {
				const body = await openStill(page, button, flags);
				const floats = page.getByRole('dialog').locator('[data-floats]');
				const shoot = async () => {
					const shots: Buffer[] = [];
					for (const float of await floats.all())
						shots.push(await page.screenshot({ clip: (await float.boundingBox())! }));
					return shots;
				};
				// 30 is where a row first reaches the title: the fade has to be complete by then.
				for (const top of [15, 30, 40, 300]) {
					await body.evaluate((node, top) => node.scrollTo(0, top), top);
					await page.addStyleTag({ content: '[role=dialog] nav { visibility: hidden }' });
					const alone = await shoot();
					await page.evaluate(() => document.head.lastElementChild!.remove());
					const over = await shoot();
					for (const [i, shot] of over.entries())
						expect(await apart(page, shot, alone[i]), `at ${top}`).toBeLessThanOrEqual(1);
				}
			});
		}
	}

	test('on glass the mask follows the scroll', async ({ page }) => {
		const body = await open(page, 'Open the navigation', '{"material":"glass"}');
		const past = () =>
			body.evaluate((node) => {
				const style = getComputedStyle(node);
				return ['above', 'below'].map((side) =>
					Number(style.getPropertyValue(`--scroll-edge-${side}`))
				);
			});
		await body.evaluate((node) => node.scrollTo(0, 0));
		await expect.poll(past).toEqual([0, 1]);
		await body.evaluate((node) => node.scrollTo(0, 100));
		await expect.poll(past).toEqual([1, 1]);
		await body.evaluate((node) => node.scrollTo(0, node.scrollHeight));
		await expect.poll(past).toEqual([1, 0]);
	});

	/** Where a finger or a wheel starts on what floats, and no row is under it. */
	const floating = (page: Page) => {
		const dialog = page.getByRole('dialog');
		return {
			'the title': dialog.getByRole('heading', { name: 'Navigation' }),
			'a link of the foot': dialog.getByRole('link', { name: '@human-kit/ui' }),
			'a button of the foot': dialog.getByRole('button', { name: /theme$/ })
		};
	};

	async function drag(page: Page, from: Locator, x: number, y: number) {
		const box = (await from.boundingBox())!;
		const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		const session = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', step?: number) =>
			session.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: step === undefined ? [] : [{ x: start.x + x * step, y: start.y + y * step }]
			});
		await touch('touchStart', 0);
		for (let step = 1; step <= 10; step++) await touch('touchMove', step / 10);
		await touch('touchEnd');
		await session.detach();
	}

	test('a wheel or a drag that starts on the title or the foot scrolls the list', async ({
		page
	}) => {
		const body = await open(page, 'Open the navigation');
		await settled(page);
		const top = () => body.evaluate((node) => node.scrollTop);
		const path = new URL(page.url()).pathname;
		for (const [name, from] of Object.entries(floating(page))) {
			await body.evaluate((node) => node.scrollTo(0, 600));
			const box = (await from.boundingBox())!;
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			await page.mouse.wheel(0, 120);
			await expect.poll(top, `wheel on ${name}`).toBeGreaterThan(600);

			await body.evaluate((node) => node.scrollTo(0, 600));
			await drag(page, from, 0, name === 'the title' ? 120 : -120);
			if (name === 'the title') await expect.poll(top, `drag on ${name}`).toBeLessThan(550);
			else await expect.poll(top, `drag on ${name}`).toBeGreaterThan(650);
		}
		// A drag is no tap: the link was not followed.
		expect(new URL(page.url()).pathname).toBe(path);
	});

	for (const name of ['the title', 'a link of the foot', 'a button of the foot'] as const) {
		test(`a swipe from ${name} closes the drawer`, async ({ page }) => {
			await open(page, 'Open the navigation');
			await settled(page);
			await drag(page, floating(page)[name], -180, 0);
			await expect(page.getByRole('dialog')).toBeHidden();
		});
	}

	test('the focus on the foot leaves the list where it was', async ({ page }) => {
		const body = await open(page, 'Open the navigation');
		await body.evaluate((node) => node.scrollTo(0, 300));
		await page.getByRole('dialog').getByRole('link', { name: '@human-kit/ui' }).focus();
		expect(await body.evaluate((node) => node.scrollTop)).toBe(300);
	});

	test('the current link opens clear of the title and the foot', async ({ page }) => {
		const body = await open(page, 'Open the navigation');
		await expect
			.poll(() =>
				body.evaluate((node) => {
					const link = node.querySelector('[aria-current=page]')!.getBoundingClientRect();
					const [top, bottom] = node.parentElement!.querySelectorAll(':scope > [data-floats]');
					return (
						link.top >= top.getBoundingClientRect().bottom &&
						link.bottom <= bottom.getBoundingClientRect().top
					);
				})
			)
			.toBe(true);
	});

	test('a list with nothing to scroll has no effect', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 900 });
		const body = await open(page, 'On this page', undefined, '/docs/installation');
		expect(await body.evaluate((node) => node.scrollHeight - node.clientHeight)).toBe(0);
		await expect(body).not.toHaveAttribute('data-scroll-under');
		await expect(page.getByRole('dialog').locator('[data-scroll-edge]')).toHaveCount(0);
	});
});

test.describe('on a desktop', () => {
	test.use({ viewport: { width: 1440, height: 720 } });

	const rail = (page: Page) => page.locator('aside.rail-scrollbar').first();

	test('the rails run from the top of the window to its bottom', async ({ page }) => {
		await visit(page, '/docs/installation');
		for (const box of await page.locator('aside.rail-scrollbar').all()) {
			expect(await box.boundingBox()).toMatchObject({ y: 0, height: 720 });
		}
		// At its start the list stands where the reading column does, under the header.
		const edge = page.locator('#main-scroll > [data-scroll-edge="top"]');
		const column = (await edge.boundingBox())!.height;
		expect(column).toBeGreaterThan(0);
		expect((await rail(page).locator('nav').boundingBox())!.y).toBe(column);
	});

	test('the header takes the pointer over a rail, and its empty room lets it through', async ({
		page
	}) => {
		await visit(page, '/docs/installation');
		await rail(page).evaluate((node) => node.scrollTo(0, 200));
		const logo = page.locator('header').getByRole('link', { name: 'human-kit design' });
		for (const control of [logo, page.locator('header').getByRole('link', { name: /GitHub/ })]) {
			expect(
				await control.evaluate((node) => {
					const box = node.getBoundingClientRect();
					const at = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
					return node.contains(at);
				})
			).toBe(true);
		}
		const box = (await logo.boundingBox())!;
		await page.mouse.move(box.x + box.width + 24, box.y + box.height / 2);
		await page.mouse.wheel(0, 100);
		await expect.poll(() => rail(page).evaluate((node) => node.scrollTop)).toBeGreaterThan(200);
	});

	/** Whether a link of the rail stands clear of the header and of the window's bottom. */
	const clear = (link: Locator) =>
		link.evaluate((node) => {
			const box = node.getBoundingClientRect();
			const header = document.querySelector('header')!.getBoundingClientRect();
			return box.top >= header.bottom && box.bottom <= window.innerHeight;
		});

	test('the current link is in view after a load', async ({ page }) => {
		await visit(page, '/docs/components/reasoning');
		await expect.poll(() => clear(rail(page).locator('[aria-current=page]'))).toBe(true);
		expect(await rail(page).evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
	});

	test('a focused link never stays under the header', async ({ page }) => {
		await visit(page, '/docs/installation');
		const link = rail(page).locator('nav li a').nth(5);
		// Puts it behind the header, then focuses it.
		await link.evaluate((node) => {
			const box = node.closest('aside')!;
			box.scrollTo(0, box.scrollTop + node.getBoundingClientRect().top - 4);
		});
		await link.focus();
		await expect.poll(() => clear(link)).toBe(true);
	});
});
