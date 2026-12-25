import { expect, test, type Page } from '@playwright/test';
import { applyFlags, flagSets, type FlagSet } from './theme-flags';

// The theme flags (`data-shape`, `data-corners`, `data-material`), on the fixture that shows the
// parts each one changes: what they turn on, where they hold (always, touch only, desktop only),
// what glass touches and what it never does, its fallbacks, and the contrast of its words over the
// landing's plate, over a busy image and over the worst backdrop there is, and that a backdrop
// does come through it. Then on the docs' own pages: the header's switches reach the live demos,
// the pane keeps the surface's own tone, and the theming guide scrolls without rastering again. The concentric and phone-width guards
// run under every set of flags too.

const PATH = '/lab/theme-flags';
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function open(page: Page) {
	await page.goto(PATH);
	await page.locator('main[data-hydrated]').waitFor();
	await page.evaluate(() => document.fonts.ready);
}

/** The used corner of the controls and the fields, and their shape. */
function controlCorners() {
	const pick = (selector: string) => {
		const element = document.querySelector(`[data-showcase=controls] ${selector}`);
		if (!element) throw new Error(`no ${selector}`);
		const css = getComputedStyle(element) as unknown as Record<string, string>;
		return { radius: css.borderTopLeftRadius, shape: css.cornerTopLeftShape ?? '' };
	};
	return {
		button: pick('button'),
		input: pick('input'),
		select: pick('button[role=combobox]'),
		search: pick('div:not([role])[class*=shadow-field]'),
		number: pick('[role=group][class*=shadow-field]'),
		badge: pick('span[class*=items-baseline]')
	};
}

/** The derived switches on <html>, as numbers. */
function switches() {
	const css = getComputedStyle(document.documentElement);
	const number = (name: string) => {
		const probe = document.createElement('div');
		probe.style.width = `calc(${css.getPropertyValue(name) || '0'} * 1px)`;
		document.body.append(probe);
		const value = parseFloat(getComputedStyle(probe).width);
		probe.remove();
		return value;
	};
	return { pill: number('--pill'), squircle: number('--squircle'), glass: number('--glass') };
}

test.describe('pill', () => {
	test('buttons and fields are pills with the flag, and not without', async ({ page }) => {
		await open(page);
		const before = await page.evaluate(controlCorners);
		for (const corner of Object.values(before)) expect(corner.radius).not.toBe('9999px');

		await applyFlags(page, 'pill');
		const after = await page.evaluate(controlCorners);
		for (const [part, corner] of Object.entries(after)) {
			expect(corner.radius, part).toBe('9999px');
		}
	});

	test('a subtree takes the default back', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'pill');
		const radius = await page.evaluate(() => {
			const section = document.querySelector<HTMLElement>('[data-showcase=controls]')!;
			section.dataset.shape = 'default';
			return getComputedStyle(section.querySelector('button')!).borderTopLeftRadius;
		});
		expect(radius).toBe('8px');
	});

	test("what is taller than one line stops at a one-line field's corner", async ({ page }) => {
		await open(page);
		await applyFlags(page, 'pill');
		const radii = await page.evaluate(() =>
			[
				...document.querySelectorAll('[data-showcase=tall] :is(textarea, [role=group])'),
				document.querySelector('[data-showcase=tall] button')!
			].map((element) => getComputedStyle(element).borderTopLeftRadius)
		);
		// Half the 26px of a field, not 9999px: a textarea and both vertical groups. Their items
		// keep the outer corner, or stay concentric inside the rail.
		expect(radii.slice(0, 3)).toEqual(['13px', '13px', '13px']);
		expect(parseFloat(radii[3])).toBeLessThanOrEqual(13);
	});

	test('a card of two lines is not a stadium', async ({ page }) => {
		await openDocs(page, '/docs/components/kanban');
		await applyFlags(page, 'pill');
		const card = page.locator('[data-sortable-item] [data-sortable-item]').first();
		const { radius, height } = await card.evaluate((element) => ({
			radius: parseFloat(getComputedStyle(element).borderTopLeftRadius),
			height: element.getBoundingClientRect().height
		}));
		// Half a one-line row.
		expect(radius).toBe(12);
		expect(height).toBeGreaterThan(2 * radius);
	});
});

test.describe('squircle', () => {
	test('every rounded box takes the superellipse, and a pill stays round', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'squircle');
		const shapes = await page.evaluate(() => {
			const css = (selector: string) =>
				getComputedStyle(document.querySelector(selector)!) as unknown as Record<string, string>;
			return {
				button: css('[data-showcase=controls] button').cornerTopLeftShape,
				image: css('[data-showcase=image] img').cornerTopLeftShape,
				radius: css('[data-showcase=controls] button').borderTopLeftRadius
			};
		});
		expect(shapes.button).toBe('superellipse(1.7)');
		expect(shapes.image).toBe('superellipse(1.7)');
		// 8px scaled to cut as deep as the round corner it replaces.
		expect(parseFloat(shapes.radius)).toBeCloseTo(12.2, 1);

		await applyFlags(page, 'all');
		const pill = await page.evaluate(
			() =>
				(
					getComputedStyle(
						document.querySelector('[data-showcase=controls] button')!
					) as unknown as Record<string, string>
				).cornerTopLeftShape
		);
		// The same corner, as Chromium 1248 and later writes it.
		expect(['round', 'superellipse(1)']).toContain(pill);
	});
});

test.describe('scope', () => {
	const cases: { set: FlagSet; on: 'touch' | 'desktop' }[] = [
		{ set: 'all on touch', on: 'touch' },
		{ set: 'all on desktop', on: 'desktop' }
	];
	for (const { set, on } of cases) {
		test(`${set}: on at a phone with touch, off at 1280 with a mouse (or the reverse)`, async ({
			browser
		}) => {
			for (const device of ['touch', 'desktop'] as const) {
				const context = await browser.newContext(
					device === 'touch' ? phone : { viewport: { width: 1280, height: 800 } }
				);
				const page = await context.newPage();
				await open(page);
				await applyFlags(page, set);
				const expected = device === on ? 1 : 0;
				expect(await page.evaluate(switches), `${device}`).toEqual({
					pill: expected,
					squircle: expected,
					glass: expected
				});
				const radius = await page.evaluate(
					() =>
						getComputedStyle(document.querySelector('[data-showcase=controls] button')!)
							.borderTopLeftRadius
				);
				if (expected) expect(radius).toBe('9999px');
				else expect(radius).not.toBe('9999px');
				await context.close();
			}
		});
	}

	test('the density attribute decides, as it does for the touch sizes', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'all on touch');
		expect((await page.evaluate(switches)).pill).toBe(0);
		await page.evaluate(() => (document.documentElement.dataset.density = 'touch'));
		expect((await page.evaluate(switches)).pill).toBe(1);
		// A compact subtree inside steps back out.
		const inner = await page.evaluate(() => {
			const section = document.querySelector<HTMLElement>('[data-showcase=controls]')!;
			section.dataset.density = 'compact';
			return getComputedStyle(section.querySelector('button')!).borderTopLeftRadius;
		});
		expect(inner).toBe('8px');
	});
});

/** What carries a backdrop filter on the page, and the open overlays' own. */
function backdrops() {
	const filtered = [...document.querySelectorAll('body *')].filter(
		(element) => getComputedStyle(element).backdropFilter !== 'none'
	);
	return filtered.map((element) => ({
		glass: element.classList.contains('glass'),
		menu: element.hasAttribute('data-menu-content'),
		filter: getComputedStyle(element).backdropFilter
	}));
}

/** Runs in the page: what a pane is made of. */
function material(elements: Element[]) {
	return elements.map((element) => {
		const css = getComputedStyle(element);
		return {
			filter: css.backdropFilter,
			fill: css.backgroundColor,
			sheen: css.backgroundImage
		};
	});
}

test.describe('glass', () => {
	test('only the open floating surface is frosted', async ({ page }) => {
		await open(page);
		expect(await page.evaluate(backdrops)).toEqual([]);

		await applyFlags(page, 'all');
		// Nothing floats yet: no page surface, card, scroller or row is blurred.
		expect(await page.evaluate(backdrops)).toEqual([]);

		await page.locator('[data-showcase-trigger=menu]').click();
		const menu = page.locator('[data-menu-content]').first();
		await expect(menu).toBeVisible();
		await expect
			.poll(() => page.evaluate(backdrops))
			.toEqual([{ glass: true, menu: true, filter: 'blur(48px) saturate(2.6)' }]);
	});

	test('a submenu beside a glass menu is the same glass', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'all');
		await page.locator('[data-showcase-trigger=menu]').click();
		await page.getByRole('menuitem', { name: 'Send to' }).hover();
		await expect(page.locator('[data-menu-content]')).toHaveCount(2);
		await page.waitForTimeout(300);
		const panels = await page
			.locator('[data-menu-content]')
			.evaluateAll((elements) =>
				elements.map((element) => [
					getComputedStyle(element).backdropFilter,
					getComputedStyle(element).backgroundColor
				])
			);
		expect(panels[0][0]).not.toBe('none');
		expect(panels[1]).toEqual(panels[0]);
	});

	test('the dialog is frosted, over its curtain', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=dialog]').click();
		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		await expect
			.poll(() => dialog.evaluate((element) => getComputedStyle(element).backdropFilter))
			.toBe('blur(48px) saturate(2.6)');
	});

	test('a select opened inside a dialog is the same glass as the dialog', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=stack]').click();
		await page.locator('[data-showcase-trigger=stack-select]').click();
		await expect(page.getByRole('listbox')).toBeVisible();
		await expect(page.locator('[data-hk-portal] .glass')).toHaveCount(2);
		await page.waitForTimeout(300);
		const [dialog, list] = await page.locator('[data-hk-portal] .glass').evaluateAll(material);
		expect(dialog.filter).not.toBe('none');
		expect(list).toEqual(dialog);
	});

	test('three toasts, spread, are all the same glass', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=toasts]').click();
		const toasts = page.locator('[data-toast-root]');
		await expect(toasts).toHaveCount(3);
		await page.waitForTimeout(600);
		// Stacked, those behind are cut to the strip that peeks over the front one.
		const clips = await toasts.evaluateAll((all) =>
			all.map((toast) => getComputedStyle(toast).clipPath !== 'inset(-48px)')
		);
		expect(clips.filter(Boolean)).toHaveLength(2);
		await page.locator('[data-toast-root][data-front]').hover();
		await expect(page.locator('[data-toast-root][data-expanded]')).toHaveCount(3);
		await page.waitForTimeout(600);
		const [first, ...rest] = await toasts.evaluateAll(material);
		expect(first.filter).toBe('blur(48px) saturate(2.6)');
		expect(rest).toEqual([first, first]);
	});

	test('a toast leaves the other surfaces glass, whichever comes first', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=toast]').click();
		await expect(page.locator('[data-toast-root]')).toHaveCount(1);
		await page.locator('[data-showcase-trigger=menu]').click();
		const menu = page.locator('[data-menu-content]').first();
		await expect(menu).toBeVisible();
		await page.waitForTimeout(300);
		expect((await menu.evaluateAll(material))[0].filter).toBe('blur(48px) saturate(2.6)');

		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=stack]').click();
		const dialog = page.locator('[data-dialog-content]');
		await expect(dialog).toBeVisible();
		await page.waitForTimeout(300);
		const before = await dialog.evaluateAll(material);
		await page.locator('[data-showcase-trigger=stack-toast]').click();
		await expect(page.locator('[data-toast-root]')).toHaveCount(1);
		await page.waitForTimeout(300);
		expect(await dialog.evaluateAll(material)).toEqual(before);
		expect(before[0].filter).toBe('blur(48px) saturate(2.6)');
	});

	test('the front of a stack of three looks as a toast alone', async ({ page }) => {
		// The inside of the front toast, clear of its edge.
		const front = async (trigger: string) => {
			await open(page);
			await applyFlags(page, 'glass');
			await page.locator('[data-showcase=image]').scrollIntoViewIfNeeded();
			await page.locator(`[data-showcase-trigger=${trigger}]`).dispatchEvent('click');
			await page.mouse.move(0, 0);
			await page.waitForTimeout(1200);
			const box = (await page.locator('[data-toast-root][data-front]').boundingBox())!;
			return page.screenshot({
				clip: { x: box.x + 8, y: box.y + 8, width: box.width - 16, height: box.height - 16 }
			});
		};
		const alone = await front('toast');
		expect((await front('toasts')).equals(alone)).toBe(true);
	});

	test('a button on a pane is part glass, and blurs nothing of its own', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=dialog]').click();
		const cancel = page.getByRole('dialog').getByRole('button', { name: 'Cancel' });
		await expect(cancel).toBeVisible();
		const [paint] = await cancel.evaluateAll(material);
		expect(paint.fill).toMatch(/\/ 0\.\d+\)$/);
		expect(paint.filter).toBe('none');
		// Only the fill: what is written in the surface colour, as on an inverse chip, stays solid.
		const ink = await cancel.evaluate((element) => {
			element.classList.add('text-surface');
			return getComputedStyle(element).color;
		});
		expect(ink).not.toMatch(/\/ /);
	});

	test('the label that travels along a toolbar is the glass of a single one', async ({ page }) => {
		await openDocs(page, '/docs/components/tooltip');
		await applyFlags(page, 'glass');
		await page.getByRole('button', { name: 'Bold' }).first().hover();
		const label = page.locator('[data-tooltip-content] .glass');
		await expect(label).toBeVisible();
		await expect
			.poll(async () => (await label.evaluateAll(material))[0].filter)
			.toBe('blur(16px) saturate(1.8)');
		expect((await label.evaluateAll(material))[0].fill).toMatch(/\/ 0\.86\)$/);
	});

	const looks = {
		material: 'blur(48px) saturate(2.6)',
		liquid: 'blur(5px) contrast(0.55) brightness(1.5) saturate(2.1)',
		frosted: 'blur(32px) saturate(0.9) brightness(1.05)'
	};
	for (const [look, filter] of Object.entries(looks)) {
		test(`data-glass="${look}" draws its own values, and nothing with glass off`, async ({
			page
		}) => {
			await open(page);
			await page.evaluate((value) => (document.documentElement.dataset.glass = value), look);
			await page.locator('[data-showcase-trigger=menu]').click();
			const menu = page.locator('[data-menu-content]').first();
			await expect(menu).toBeVisible();
			await page.waitForTimeout(200);
			expect(await page.evaluate(backdrops)).toEqual([]);
			await page.evaluate(() => (document.documentElement.dataset.material = 'glass'));
			await expect
				.poll(() => menu.evaluate((element) => getComputedStyle(element).backdropFilter))
				.toBe(filter);
		});
	}

	test('with no data-glass the look is Material', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=menu]').click();
		const menu = page.locator('[data-menu-content]').first();
		await expect(menu).toBeVisible();
		await page.waitForTimeout(300);
		const plain = await menu.evaluateAll(material);
		await page.evaluate(() => (document.documentElement.dataset.glass = 'material'));
		expect(await menu.evaluateAll(material)).toEqual(plain);
	});

	for (const [name, emulate] of [
		['reduced transparency', 'transparency'],
		['forced colours', 'forced-colors']
	] as const) {
		test(`falls back to the solid surface under ${name}, in every look`, async ({ page }) => {
			if (emulate === 'forced-colors') await page.emulateMedia({ forcedColors: 'active' });
			else {
				const session = await page.context().newCDPSession(page);
				await session.send('Emulation.setEmulatedMedia', {
					features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }]
				});
			}
			await open(page);
			await applyFlags(page, 'glass');
			await page.locator('[data-showcase-trigger=menu]').click();
			await expect(page.locator('[data-menu-content]')).toBeVisible();
			await page.waitForTimeout(200);
			for (const look of ['material', 'liquid', 'frosted']) {
				await page.evaluate((value) => (document.documentElement.dataset.glass = value), look);
				expect(await page.evaluate(backdrops), look).toEqual([]);
			}
		});
	}
});

/**
 * Runs in the page: the lowest contrast of the muted words against a screenshot of a stretch of
 * the panel with no words in it, the frosted backdrop as the words stand on it: the same blur and
 * the same fill.
 */
async function lowestContrast({ png, ink }: { png: string; ink: string }) {
	const image = new Image();
	image.src = `data:image/png;base64,${png}`;
	await image.decode();
	const canvas = document.createElement('canvas');
	canvas.width = image.width;
	canvas.height = image.height;
	const context = canvas.getContext('2d', { willReadFrequently: true })!;
	context.fillStyle = ink;
	context.fillRect(0, 0, 1, 1);
	const [ir, ig, ib] = context.getImageData(0, 0, 1, 1).data;
	context.drawImage(image, 0, 0);
	const channel = (value: number) => {
		const c = value / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	const luminance = (r: number, g: number, b: number) =>
		0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
	const text = luminance(ir, ig, ib);
	const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
	let lowest = Infinity;
	for (let i = 0; i < data.length; i += 4) {
		const back = luminance(data[i], data[i + 1], data[i + 2]);
		lowest = Math.min(lowest, (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05));
	}
	return lowest;
}

test.describe('contrast over glass', () => {
	test.use({ deviceScaleFactor: 1 });
	for (const theme of ['light', 'dark'] as const) {
		for (const where of ['plate', 'image'] as const) {
			test(`the muted words keep 4.5:1 over the ${where}, ${theme}`, async ({ page }) => {
				await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
				await open(page);
				await applyFlags(page, 'glass');
				await page.locator(`[data-showcase=${where}]`).scrollIntoViewIfNeeded();
				const trigger = where === 'plate' ? 'menu' : 'popover';
				await page.locator(`[data-showcase-trigger=${trigger}]`).click();
				const panel =
					where === 'plate'
						? page.locator('[data-menu-content]').first()
						: page.locator('[data-hk-portal] .glass').first();
				await expect(panel).toBeVisible();
				await page.waitForTimeout(400);
				expect(await panel.evaluate((el) => getComputedStyle(el).backdropFilter)).not.toBe('none');
				const ink = await panel.evaluate((el) =>
					getComputedStyle(el).getPropertyValue('--ink-muted')
				);
				// A stretch with no words: the end of a row without a shortcut in the menu, the room
				// above the title in the popover. Clear of the words by 2px.
				const box =
					where === 'plate'
						? (await page.getByRole('menuitem', { name: 'Print summary' }).boundingBox())!
						: (await panel.boundingBox())!;
				const clip =
					where === 'plate'
						? {
								x: box.x + box.width * 0.75,
								y: box.y + 2,
								width: box.width * 0.25 - 8,
								height: box.height - 4
							}
						: { x: box.x + 16, y: box.y + 3, width: box.width - 32, height: 7 };
				const png = (await page.screenshot({ clip })).toString('base64');
				const ratio = await page.evaluate(lowestContrast, { png, ink });
				expect(ratio).toBeGreaterThanOrEqual(4.5);
			});
		}
	}
});

test.describe('no layout shift', () => {
	for (const device of ['desktop', 'touch'] as const) {
		test(`the flags move no box, only corners (${device})`, async ({ browser }) => {
			const context = await browser.newContext(
				device === 'touch' ? phone : { viewport: { width: 1280, height: 800 } }
			);
			const page = await context.newPage();
			await open(page);
			const boxes = () =>
				[...document.querySelectorAll('main *')].map((element) => {
					const r = element.getBoundingClientRect();
					return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 2) / 2).join(',');
				});
			const base = await page.evaluate(boxes);
			for (const set of Object.keys(flagSets) as FlagSet[]) {
				await applyFlags(page, set);
				const moved = (await page.evaluate(boxes)).filter((box, i) => box !== base[i]);
				expect(moved, set).toEqual([]);
			}
			await context.close();
		});
	}
});

/**
 * Runs in the page: the contrast of a pane's words against its own fill laid over a flat backdrop,
 * composited as the browser does it. The blur changes nothing over a flat colour, thus this is
 * the pane over the worst backdrop there is: black under a light glass, white under a dark one.
 */
function contrastOverBackdrop({ selector, backdrop }: { selector: string; backdrop: string }) {
	const panel = document.querySelector<HTMLElement>(selector)!;
	const css = getComputedStyle(panel);
	const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
	const pixel = (...paints: string[]) => {
		context.clearRect(0, 0, 1, 1);
		for (const paint of paints) {
			context.fillStyle = paint;
			context.fillRect(0, 0, 1, 1);
		}
		return context.getImageData(0, 0, 1, 1).data;
	};
	const luminance = ([r, g, b]: Uint8ClampedArray) => {
		const channel = (value: number) => {
			const c = value / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
	};
	const ground = luminance(pixel(backdrop, css.backgroundColor));
	const against = (ink: string) => {
		const text = luminance(pixel(ink));
		return (Math.max(ground, text) + 0.05) / (Math.min(ground, text) + 0.05);
	};
	return {
		ink: against(css.color),
		muted: against(css.getPropertyValue('--ink-muted')),
		subtle: against(css.getPropertyValue('--ink-subtle'))
	};
}

test.describe('contrast over the worst backdrop', () => {
	for (const [theme, backdrop] of [
		['light', '#000'],
		['dark', '#fff']
	] as const) {
		test(`the words hold over ${backdrop}, ${theme}`, async ({ page }) => {
			await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
			await open(page);
			await applyFlags(page, 'glass');
			await page.locator('[data-showcase-trigger=menu]').click();
			const menu = page.locator('[data-menu-content]').first();
			await expect(menu).toBeVisible();
			await expect
				.poll(() => menu.evaluate((element) => getComputedStyle(element).backdropFilter))
				.not.toBe('none');
			const ratios = await page.evaluate(contrastOverBackdrop, {
				selector: '[data-menu-content]',
				backdrop
			});
			expect(ratios.ink).toBeGreaterThanOrEqual(4.5);
			// Muted words are secondary: 3:1 over a backdrop no page really is.
			expect(ratios.muted).toBeGreaterThanOrEqual(3);
			// Icons, shortcuts and group labels: held to the non-text bar, as on a solid surface.
			expect(ratios.subtle).toBeGreaterThanOrEqual(3);
		});
	}
});

/** A docs page, hydrated and settled. */
async function openDocs(page: Page, path: string) {
	await page.goto(path);
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
	await page.evaluate(() => document.fonts.ready);
}

/** Turns the three flags on with the switches in the docs' header, as a reader does. */
async function switchFlagsOn(page: Page) {
	await page.getByRole('button', { name: 'Theme flags' }).click();
	const switches = page.locator('[data-hk-portal] [data-theme-flags]');
	await expect(switches).toBeVisible();
	for (const flag of ['shape', 'corners', 'material']) {
		await switches.locator(`[data-flag=${flag}]`).getByText('Always', { exact: true }).click();
	}
	await page.keyboard.press('Escape');
	await expect(switches).toBeHidden();
}

/**
 * How far apart the lightest and the darkest pixel of a stretch of the page are, per channel, at
 * most: 0 over a flat fill, and more where a backdrop comes through.
 */
async function spread(page: Page, clip: { x: number; y: number; width: number; height: number }) {
	const png = await page.screenshot({ clip });
	return page.evaluate(async (data) => {
		const image = new Image();
		image.src = `data:image/png;base64,${data}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = image.width;
		canvas.height = image.height;
		const context = canvas.getContext('2d', { willReadFrequently: true })!;
		context.drawImage(image, 0, 0);
		const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height);
		let widest = 0;
		for (let c = 0; c < 3; c++) {
			let low = 255;
			let high = 0;
			for (let i = c; i < pixels.length; i += 4) {
				low = Math.min(low, pixels[i]);
				high = Math.max(high, pixels[i]);
			}
			widest = Math.max(widest, high - low);
		}
		return widest;
	}, png.toString('base64'));
}

test.describe('over content', () => {
	test.use({ deviceScaleFactor: 1 });
	for (const theme of ['light', 'dark'] as const) {
		test(`the backdrop comes through the pane, and not through the solid one, ${theme}`, async ({
			page
		}) => {
			await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
			await open(page);
			await page.locator('[data-showcase=image]').scrollIntoViewIfNeeded();
			await page.locator('[data-showcase-trigger=popover]').click();
			const panel = page.locator('[data-hk-portal] .glass').first();
			await expect(panel).toBeVisible();
			await page.waitForTimeout(400);
			// The room above the title, clear of the words and of the rim.
			const box = (await panel.boundingBox())!;
			const clip = { x: box.x + 16, y: box.y + 3, width: box.width - 32, height: 7 };
			expect(await spread(page, clip)).toBeLessThanOrEqual(1);

			await applyFlags(page, 'glass');
			await expect
				.poll(() => panel.evaluate((el) => getComputedStyle(el).backdropFilter))
				.not.toBe('none');
			await page.waitForTimeout(200);
			expect(await spread(page, clip)).toBeGreaterThanOrEqual(12);
		});
	}
});

test.describe('on a component page', () => {
	test.use({ deviceScaleFactor: 1 });

	for (const theme of ['light', 'dark'] as const) {
		test(`the header's switches reach the live demo, and its menu reads as glass, ${theme}`, async ({
			page
		}) => {
			await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
			await openDocs(page, '/docs/components/menu');
			const trigger = page.getByRole('button', { name: 'Export' }).first();
			const menu = page.locator('[data-menu-content]').first();

			// Solid first.
			await trigger.click();
			await expect(menu).toBeVisible();
			expect(await menu.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');
			await page.keyboard.press('Escape');
			await expect(menu).toBeHidden();

			await switchFlagsOn(page);
			const html = page.locator('html');
			await expect(html).toHaveAttribute('data-shape', 'pill');
			await expect(html).toHaveAttribute('data-corners', 'squircle');
			await expect(html).toHaveAttribute('data-material', 'glass');

			// Pill and squircle reach the demo's own parts.
			const corner = await trigger.evaluate((el) => {
				const css = getComputedStyle(el) as unknown as Record<string, string>;
				return { radius: css.borderTopLeftRadius, squircle: CSS.supports('corner-shape', 'round') };
			});
			expect(corner.radius).toBe('9999px');

			// Glass reaches its menu: a thinned fill, a blur behind it, a line of light on its rim.
			await trigger.click();
			await expect(menu).toBeVisible();
			await page.waitForTimeout(300);
			const paint = await menu.evaluate((el) => {
				const css = getComputedStyle(el) as unknown as Record<string, string>;
				return {
					filter: css.backdropFilter,
					fill: css.backgroundColor,
					shadow: css.boxShadow,
					shape: css.cornerTopLeftShape ?? ''
				};
			});
			expect(paint.filter).toContain('blur(48px)');
			expect(paint.fill).toMatch(/\/ 0\.\d+\)$/);
			expect(paint.shadow).toContain('inset');
			if (corner.squircle) expect(paint.shape).toContain('superellipse');

			// At most 75% of the fill stays, so a backdrop does come through.
			const alpha = paint.fill.match(/\/ ([\d.]+)\)$/);
			expect(Number(alpha![1])).toBeLessThanOrEqual(0.75);

			// The flags are kept for the next page.
			await page.keyboard.press('Escape');
			await openDocs(page, '/docs/components/popover');
			await expect(html).toHaveAttribute('data-material', 'glass');
		});
	}

	// The first demo of each page: its trigger is the first control that opens something, and a
	// tooltip's is hovered.
	for (const part of ['popover', 'select', 'dialog', 'drawer', 'tooltip'] as const) {
		for (const theme of ['light', 'dark'] as const) {
			test(`the ${part} of its page is frosted with the flag on <html>, ${theme}`, async ({
				page
			}) => {
				await page.addInitScript((value) => {
					localStorage.setItem('theme', value);
					localStorage.setItem('theme-flags', JSON.stringify({ material: 'glass' }));
				}, theme);
				await openDocs(page, `/docs/components/${part}`);
				await expect(page.locator('html')).toHaveAttribute('data-material', 'glass');
				const demo = page.locator('#main-scroll .doc-block').first();
				if (part === 'tooltip') await demo.getByRole('button', { name: 'Print' }).hover();
				else await demo.locator('[aria-haspopup]').first().click();
				const surface = page.locator('[data-hk-portal] .glass').first();
				await expect(surface).toBeVisible();
				await expect
					.poll(() => surface.evaluate((el) => getComputedStyle(el).backdropFilter))
					// The label is inverted and has its own, thinner values.
					.toContain(part === 'tooltip' ? 'blur(16px)' : 'blur(48px)');
				expect(await surface.evaluate((el) => getComputedStyle(el).backgroundColor)).toMatch(
					/\/ 0\.\d+\)$/
				);
			});
		}
	}
});

// Scrolling the theming guide. Its reading pane is a scroller inside the page: with no opaque
// ground of its own the browser does not composite it at 1x, and each frame of a scroll rasters
// everything in view again, the flags' comparison (shadows, superellipses) included. These are
// counts, not timings: they hold on a slow machine.
test.describe('the theming guide scrolls light', () => {
	test.use({ deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });

	test('only the comparison carries a blur, and nothing does with the flags off elsewhere', async ({
		page
	}) => {
		await openDocs(page, '/docs/theming');
		const filtered = await page.evaluate(() =>
			[...document.querySelectorAll('body *')]
				.filter((element) => getComputedStyle(element).backdropFilter !== 'none')
				.map((element) => Boolean(element.closest('[data-flags-compare] [data-material=glass]')))
		);
		// The Glass column and the All three column: one small panel each.
		expect(filtered).toEqual([true, true]);
	});

	test('the reading pane is composited: a scroll does not raster its tiles again', async ({
		page
	}) => {
		await openDocs(page, '/docs/theming');
		const pane = page.locator('#main-scroll');
		// An opaque ground is what lets the browser composite the scroller and keep its text crisp.
		const ground = await pane.evaluate((el) => getComputedStyle(el).backgroundColor);
		expect(ground).not.toBe('rgba(0, 0, 0, 0)');
		expect(ground).not.toMatch(/\/ 0?\.\d+\)$|rgba\(.*, 0?\.\d+\)$/);

		await page
			.locator('[data-flags-compare]')
			.evaluate((el) => el.scrollIntoView({ block: 'end' }));
		await page.waitForTimeout(300);

		const session = await page.context().newCDPSession(page);
		const events: { name: string; ph: string }[] = [];
		session.on('Tracing.dataCollected', (chunk) => events.push(...(chunk.value as typeof events)));
		await session.send('Tracing.start', {
			transferMode: 'ReportEvents',
			traceConfig: { includedCategories: ['cc', 'disabled-by-default-devtools.timeline'] }
		});
		const frames = 60;
		await pane.evaluate(async (el, count) => {
			for (let i = 0; i < count; i++) {
				el.scrollBy(0, i < count / 2 ? 8 : -8);
				await new Promise((resolve) => requestAnimationFrame(resolve));
			}
		}, frames);
		const done = new Promise((resolve) => session.once('Tracing.tracingComplete', resolve));
		await session.send('Tracing.end');
		await done;

		// Rastered again on every frame, the pane costs a few tiles a frame (some 240 here). Composited,
		// only the tiles that come into view are drawn, once.
		const rasters = events.filter((event) => event.name === 'RasterTask' && event.ph === 'X');
		expect(rasters.length).toBeLessThan(frames);
	});
});
