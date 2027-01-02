import { expect, test, type Locator, type Page } from '@playwright/test';

// Content that passes under what floats over it, by the three doors the kit gives: a drawer or a
// dialog on its own, the `header` and `footer` of a Scroll Area, and a bare Scroll Edge with the
// room to keep clear.

const GLASS = '{"material":"glass"}';

async function visit(page: Page, path: string, flags = '{}') {
	await page.addInitScript((value) => localStorage.setItem('theme-flags', value), flags);
	await page.goto(path);
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
}

const box = async (locator: Locator) => (await locator.boundingBox())!;

/** The largest difference of a channel between two pictures of one size. */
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

/** Whether `row` stands clear of both floats. */
const between = async (row: Locator, header: Locator, footer: Locator) => {
	const [at, top, bottom] = [await box(row), await box(header), await box(footer)];
	return at.y >= top.y + top.height - 0.5 && at.y + at.height <= bottom.y + 0.5;
};

/** Checks that no pixel of `floats` changes with the content of `scroller` out of sight. */
async function noInk(page: Page, scroller: Locator, floats: Locator[]) {
	const shoot = async () => {
		const shots: Buffer[] = [];
		for (const float of floats) shots.push(await page.screenshot({ clip: await box(float) }));
		return shots;
	};
	const hidden = (hide: boolean) =>
		scroller.evaluate((node, hide) => {
			for (const child of node.children)
				(child as HTMLElement).style.visibility = hide ? 'hidden' : '';
		}, hide);
	// 30 is where a row first reaches a float: the fade has to be complete by then.
	for (const top of [15, 30, 40, 200]) {
		await scroller.evaluate((node, top) => node.scrollTo(0, top), top);
		// Again if a frame was still on its way: ink that is there stays there.
		await expect(async () => {
			await hidden(true);
			const alone = await shoot();
			await hidden(false);
			for (const [i, shot] of (await shoot()).entries())
				expect(await apart(page, shot, alone[i]), `float ${i} at ${top}`).toBeLessThanOrEqual(1);
		}).toPass({ timeout: 5000 });
	}
}

test.describe('a dialog, by itself', () => {
	test.use({ viewport: { width: 1000, height: 560 } });

	async function open(page: Page, button = 'Patient record', flags?: string) {
		await visit(page, '/docs/components/dialog', flags);
		await page.getByRole('button', { name: button }).click();
		const dialog = page.getByRole('dialog');
		await expect(dialog.getByRole('textbox').first()).toBeFocused();
		await dialog.evaluate((node) =>
			Promise.all(
				node
					.getAnimations({ subtree: true })
					.filter((animation) => animation.timeline instanceof DocumentTimeline)
					.map((animation) => animation.finished)
			)
		);
		return {
			dialog,
			header: dialog.locator('[data-overlay-header]'),
			body: dialog.locator('[data-overlay-part]:not([data-overlay-footer])'),
			footer: dialog.locator('[data-overlay-footer]'),
			edges: dialog.locator('[data-scroll-edge]')
		};
	}

	test('the body runs under the title and the foot, and the foot has no ledge', async ({
		page
	}) => {
		const { dialog, body, header, footer, edges } = await open(page);
		await expect(body).toHaveAttribute('data-scroll-under', 'top bottom');
		await expect(edges).toHaveCount(2);
		await expect(footer).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
		await expect(footer).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
		const panel = await box(dialog);
		const scroller = await box(body);
		expect(Math.abs(scroller.y - panel.y)).toBeLessThanOrEqual(1);
		expect(Math.abs(scroller.y + scroller.height - panel.y - panel.height)).toBeLessThanOrEqual(1);
		// The blur reaches past what floats.
		for (const [side, float] of [
			['top', header],
			['bottom', footer]
		] as const) {
			const effect = await box(
				dialog.locator(`[data-scroll-edge="${side}"] > [data-scroll-edge-effect]`)
			);
			expect(effect.height).toBeGreaterThan((await box(float)).height);
		}
	});

	test('the first and the last row stand clear', async ({ page }) => {
		const { body, header, footer } = await open(page);
		const fields = body.locator('input');
		expect(await between(fields.first(), header, footer)).toBe(true);
		await body.evaluate((node) => node.scrollTo(0, node.scrollHeight));
		expect(await between(fields.last(), header, footer)).toBe(true);
	});

	test('the focus and scrollIntoView land clear', async ({ page }) => {
		const { body, header, footer } = await open(page);
		// One with room to scroll it behind either end.
		for (const [end, n] of [
			['top', 3],
			['bottom', 8]
		] as const) {
			const field = body.locator('input').nth(n);
			// Behind what floats at that end.
			await field.evaluate((node, end) => {
				node.blur();
				const scroller = node.closest('[data-overlay-part]')!;
				const panel = node.closest('[role=dialog]')!.getBoundingClientRect();
				const at = node.getBoundingClientRect();
				scroller.scrollTop += end === 'top' ? at.top - panel.top - 4 : at.bottom - panel.bottom + 4;
			}, end);
			expect(await between(field, header, footer)).toBe(false);
			await field.focus();
			await expect.poll(() => between(field, header, footer)).toBe(true);
		}
		const first = body.locator('input').nth(3);
		await body.evaluate((node) => node.scrollTo(0, node.scrollHeight));
		await first.evaluate((node) => node.scrollIntoView({ block: 'start' }));
		await expect.poll(() => between(first, header, footer)).toBe(true);
	});

	test('a wheel on the title scrolls the body', async ({ page }) => {
		const { body, dialog } = await open(page);
		const title = await box(dialog.getByRole('heading'));
		await page.mouse.move(title.x + 20, title.y + title.height / 2);
		await page.mouse.wheel(0, 200);
		await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
	});

	test('`scrollUnder={false}` keeps the three apart', async ({ page }) => {
		const { body, header, footer, edges } = await open(page, 'With the parts apart');
		await expect(body).not.toHaveAttribute('data-scroll-under');
		await expect(edges).toHaveCount(0);
		await expect(footer).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
		const [top, scroller] = [await box(header), await box(body)];
		expect(Math.abs(top.y + top.height - scroller.y)).toBeLessThanOrEqual(1);
	});

	test('with content that fits it is the dialog it was', async ({ page }) => {
		await page.setViewportSize({ width: 1000, height: 1400 });
		const shots: Buffer[] = [];
		for (const button of ['Patient record', 'With the parts apart']) {
			const { body, dialog, edges } = await open(page, button);
			await expect(body).not.toHaveAttribute('data-scroll-under');
			await expect(edges).toHaveCount(0);
			shots.push(await dialog.screenshot({ animations: 'disabled', caret: 'hide' }));
		}
		expect(await apart(page, shots[0], shots[1])).toBeLessThanOrEqual(1);
	});

	test('it follows what the body holds', async ({ page }) => {
		const { body, edges } = await open(page);
		await expect(edges).toHaveCount(2);
		await body.evaluate((node) =>
			[...node.children].slice(1).forEach((child) => ((child as HTMLElement).hidden = true))
		);
		// A child's size changed, which the body watches.
		await expect(edges).toHaveCount(0);
		await expect(body).not.toHaveAttribute('data-scroll-under');
	});

	test('on glass no row shows behind what floats', async ({ page }) => {
		const { body, header, footer } = await open(page, 'Patient record', GLASS);
		await expect(body).not.toHaveCSS('mask-image', 'none');
		await body.evaluate((node) => (node.querySelector('input') as HTMLElement).blur());
		await noInk(page, body, [header, footer.getByRole('button', { name: 'Cancel' })]);
	});

	test('under squircle corners it blurs, and a picture across the title is still cut', async ({
		page
	}) => {
		const { body, header, dialog } = await open(page, 'Patient record', '{"corners":"squircle"}');
		await expect(body).toHaveCSS('mask-image', 'none');
		await expect(dialog.locator('[data-scroll-edge="bottom"] [data-pane="3"]')).toHaveCSS(
			'backdrop-filter',
			/^blur/
		);
		// A picture from side to side at the very head, where the panel rounds.
		await header.evaluate((node) => {
			const picture = document.createElement('div');
			picture.dataset.picture = '';
			const style = getComputedStyle(node);
			picture.style.cssText = `height: 5rem; flex: none; background: red; margin:
				-${style.paddingTop} -${style.paddingRight} 0 -${style.paddingLeft}`;
			node.prepend(picture);
		});
		// By the pixels: hit testing does not follow the shape of this clip.
		const at = await box(dialog);
		const red = async (x: number) => {
			const png = await page.screenshot({ clip: { x, y: at.y + 1, width: 1, height: 1 } });
			return page.evaluate(async (source) => {
				const image = new Image();
				image.src = `data:image/png;base64,${source}`;
				await image.decode();
				const context = new OffscreenCanvas(1, 1).getContext('2d')!;
				context.drawImage(image, 0, 0);
				const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
				return r > 200 && g < 60 && b < 60;
			}, png.toString('base64'));
		};
		// The picture is there, and gone at both corners.
		await expect.poll(() => red(at.x + 60)).toBe(true);
		expect(await red(at.x + 1)).toBe(false);
		expect(await red(at.x + at.width - 2)).toBe(false);
	});
});

test.describe('a drawer under a finger', () => {
	test.use({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true });

	test('its panes stand down while it is dragged, and ease back once it has landed', async ({
		page
	}) => {
		await visit(page, '/docs/components/scroll-edge');
		await page.getByRole('button', { name: 'Open the navigation' }).click();
		const dialog = page.getByRole('dialog');
		const body = dialog.locator('[data-overlay-part]').filter({ has: page.locator('nav') });
		await expect(body).toHaveAttribute('data-scroll-under');
		await body.evaluate((node) => (node.scrollTop = 190));
		const pane = dialog.locator('[data-scroll-edge="top"] [data-pane="3"]');
		await expect(pane).toHaveCSS('backdrop-filter', /^blur\([1-9]/);
		const cdp = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
			cdp.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: x === undefined ? [] : [{ x, y: 370 }]
			});
		await touch('touchStart', 240);
		for (const x of [225, 205, 190]) await touch('touchMove', x);
		await expect(dialog).toHaveAttribute('data-swiping');
		await expect(pane).toHaveCSS('display', 'none');
		await expect(dialog.locator('[data-scroll-edge="top"] [data-wash]')).toHaveCSS(
			'display',
			'block'
		);
		for (const x of [210, 240]) await touch('touchMove', x);
		await touch('touchEnd');
		// Still out at the lift, while the panel lands.
		expect(await pane.evaluate((node) => getComputedStyle(node).display)).toBe('none');
		await expect(pane).toHaveCSS('display', 'block');
		await expect(pane).toHaveCSS('backdrop-filter', /^blur\([1-9]/);
	});
});

test.describe('a Scroll Area with a header and a footer', () => {
	async function open(page: Page, flags?: string) {
		await visit(page, '/docs/components/scroll-area', flags);
		const region = page.getByRole('region', { name: 'Waiting list' });
		const area = region.locator('..');
		await area.scrollIntoViewIfNeeded();
		await expect(region).toHaveAttribute('data-scroll-under', 'top bottom');
		return {
			area,
			region,
			header: area.locator('[data-floats="top"]'),
			footer: area.locator('[data-floats="bottom"]'),
			rows: region.locator('li')
		};
	}

	test('it runs under them, with the first and the last row clear', async ({ page }) => {
		const { area, region, header, footer, rows } = await open(page);
		const [outer, inner] = [await box(area), await box(region)];
		expect(Math.abs(inner.y - outer.y)).toBeLessThanOrEqual(1);
		expect(Math.abs(inner.height - outer.height)).toBeLessThanOrEqual(2);
		expect(await between(rows.first(), header, footer)).toBe(true);
		await region.evaluate((node) => node.scrollTo(0, node.scrollHeight));
		expect(await between(rows.last(), header, footer)).toBe(true);
		await rows.nth(8).evaluate((node) => node.scrollIntoView({ block: 'nearest' }));
		expect(await between(rows.nth(8), header, footer)).toBe(true);
	});

	test('the keyboard goes header, content, footer', async ({ page }) => {
		const { area, region } = await open(page);
		await area.getByRole('button', { name: 'Sort' }).focus();
		await page.keyboard.press('Tab');
		await expect(region).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(area.getByRole('button', { name: 'Add a patient' })).toBeFocused();
	});

	test('a wheel on them scrolls it, and the bar ends where they do', async ({ page }) => {
		const { area, region, header, footer } = await open(page);
		for (const float of [header.locator('p'), footer.getByRole('button')]) {
			await region.evaluate((node) => node.scrollTo(0, 60));
			const at = await box(float);
			await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
			const paged = () => page.locator('#main-scroll').evaluate((node) => node.scrollTop);
			const before = await paged();
			await page.mouse.wheel(0, 100);
			await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBeGreaterThan(60);
			// The page behind stays.
			expect(await paged()).toBe(before);
		}
		const bar = await box(area.locator('[data-scroll-area-scrollbar]'));
		const [top, bottom] = [await box(header), await box(footer)];
		expect(bar.y).toBeGreaterThanOrEqual(top.y + top.height - 1);
		expect(bar.y + bar.height).toBeLessThanOrEqual(bottom.y + 1);
	});

	test('with nothing to scroll there is no effect, and the three stand in a column', async ({
		page
	}) => {
		const { region, header, footer, rows } = await open(page);
		await rows.evaluateAll((nodes) => nodes.slice(2).forEach((node) => node.remove()));
		await expect(region).not.toHaveAttribute('data-more-end');
		for (const effect of await region.locator('[data-scroll-edge-effect] > *').all())
			await expect(effect).toBeHidden();
		expect(await between(rows.first(), header, footer)).toBe(true);
		expect(await region.evaluate((node) => node.scrollHeight - node.clientHeight)).toBe(0);
	});

	test('on a glass panel no row shows behind them', async ({ page }) => {
		const { area, region, header, footer } = await open(page, GLASS);
		await area.evaluate((node) => node.parentElement!.classList.add('glass'));
		await expect(region).not.toHaveCSS('mask-image', 'none');
		await noInk(page, region, [header, footer.getByRole('button')]);
	});
});

test.describe('the inbox of floating bars, on a phone', () => {
	test.use({ viewport: { width: 320, height: 760 }, isMobile: true, hasTouch: true });

	const inbox = async (page: Page, flags = '{}') => {
		await visit(page, '/docs/components/scroll-edge', flags);
		const viewport = page.locator('[data-scroll-area-viewport][aria-label="Inbox"]');
		await viewport.scrollIntoViewIfNeeded();
		return { viewport, area: viewport.locator('..') };
	};

	test('its tab bar fits the frame at 320px', async ({ page }) => {
		const { area } = await inbox(page);
		const frame = await box(area);
		const bar = await box(area.getByRole('navigation', { name: 'Sections' }));
		expect(bar.x).toBeGreaterThanOrEqual(frame.x);
		expect(bar.x + bar.width).toBeLessThanOrEqual(frame.x + frame.width);
	});

	test('no layer of an edge rounds a corner at its inner end', async ({ page }) => {
		await visit(page, '/docs/components/dialog');
		await page.getByRole('button', { name: 'Patient record' }).first().click();
		const dialog = page.getByRole('dialog', { name: 'Patient record' });
		for (const [side, inner] of [
			['top', 'borderBottomLeftRadius'],
			['bottom', 'borderTopLeftRadius']
		] as const) {
			const layers = dialog.locator(`[data-scroll-edge="${side}"] [data-scroll-edge-effect] > *`);
			// The edge draws its layers a moment after the dialog is in.
			await expect(layers.nth(1)).toBeAttached();
			const radii = await layers.evaluateAll(
				(nodes, inner) => nodes.map((node) => getComputedStyle(node)[inner]),
				inner
			);
			expect([...new Set(radii)]).toEqual(['0px']);
		}
	});

	test('under squircle corners the viewport shapes its edges, which have no corner', async ({
		page
	}) => {
		const { area, viewport } = await inbox(page, '{"corners":"squircle"}');
		const radii = await area
			.locator('[data-scroll-edge-effect] > *')
			.evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).borderRadius));
		expect([...new Set(radii)]).toEqual(['0px']);
		// The shape of the box it is in, whatever a browser calls it.
		const shape = (node: Element) => getComputedStyle(node).getPropertyValue('corner-shape');
		expect(await viewport.evaluate(shape)).toBe(await area.evaluate(shape));
	});
});

test.describe('the server’s HTML, with no script', () => {
	test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });

	test('the reading pane keeps clear of the header', async ({ page }) => {
		await page.goto('/docs/components/dialog');
		const pane = page.locator('#main-scroll');
		expect(await box(pane)).toMatchObject({ y: 0, height: 720 });
		const header = await box(page.locator('header').first());
		expect((await box(pane.getByRole('heading', { level: 1 }))).y).toBeGreaterThan(
			header.y + header.height
		);
		await expect(pane).toHaveCSS('scroll-padding-top', '68px');
	});

	test('an area keeps clear of what it was told of', async ({ page }) => {
		await page.goto('/docs/components/scroll-area');
		const region = page.getByRole('region', { name: 'Morning' });
		const title = await box(page.getByText('Morning', { exact: true }).first());
		expect((await box(region.locator('li').first())).y).toBeGreaterThan(title.y + title.height);
	});
});

test.describe('the reading pane', () => {
	test.use({ viewport: { width: 1440, height: 720 } });

	const under = async (page: Page, locator: Locator) =>
		(await box(locator)).y - ((await box(page.locator('header').first())).y + 28);

	test('an anchor lands clear of the header, and "On this page" marks it', async ({ page }) => {
		await visit(page, '/docs/components/dialog#usage');
		const heading = page.locator('#main-scroll h2#usage');
		await expect.poll(() => under(page, heading)).toBeGreaterThan(0);
		const current = page.locator('aside nav[aria-label="On this page"] a[data-active]');
		await expect(current).toHaveAttribute('href', '#usage');
		await page.locator('aside nav[aria-label="On this page"] a[href="#installation"]').click();
		await expect.poll(() => under(page, page.locator('h2#installation'))).toBeGreaterThan(0);
		await expect(current).toHaveAttribute('href', '#installation');
	});

	test('a focused link never stays under the header', async ({ page }) => {
		await visit(page, '/docs/installation');
		const link = page.locator('#main-scroll a').nth(2);
		await link.evaluate((node) => {
			const pane = node.closest('#main-scroll')!;
			pane.scrollTop += node.getBoundingClientRect().top - 4;
		});
		await link.focus();
		await expect.poll(() => under(page, link)).toBeGreaterThan(0);
	});

	test('the header takes the pointer over it', async ({ page }) => {
		await visit(page, '/docs/components/table');
		await page.locator('#main-scroll').evaluate((node) => node.scrollTo(0, 600));
		for (const control of await page
			.locator('header:first-of-type a:visible, header:first-of-type button:visible')
			.all()) {
			expect(
				await control.evaluate((node) => {
					const at = node.getBoundingClientRect();
					return node.contains(
						document.elementFromPoint(at.x + at.width / 2, at.y + at.height / 2)
					);
				})
			).toBe(true);
		}
	});

	test('printed, it is the page alone', async ({ page }) => {
		await visit(page, '/docs/installation');
		await page.emulateMedia({ media: 'print' });
		await expect(page.locator('main')).toHaveCSS('margin-top', '0px');
		for (const edge of await page.locator('#main-scroll > [data-scroll-edge]').all())
			await expect(edge).toHaveCSS('height', '0px');
	});
});
