import { expect, test, type Page } from '@playwright/test';
import { applyFlags, flagSets, type FlagSet } from './theme-flags';

// The theme flags (`data-shape`, `data-corners`, `data-material`), on the fixture that shows the
// parts each one changes: what they turn on, where they hold (always, touch only, desktop only),
// what glass touches and what it never does, its fallbacks, and the contrast of its words over the
// landing's plate and over a busy image. The concentric and phone-width guards run under every
// set of flags too.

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
		expect(pill).toBe('round');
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
			.toEqual([{ glass: true, menu: true, filter: 'blur(16px) saturate(1.8)' }]);
	});

	test('a submenu over a glass menu is solid: one layer of blur at a time', async ({ page }) => {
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
		expect(panels[1]).toEqual(['none', 'oklch(1 0 0)']);
	});

	test('the dialog is frosted, over its curtain', async ({ page }) => {
		await open(page);
		await applyFlags(page, 'glass');
		await page.locator('[data-showcase-trigger=dialog]').click();
		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		await expect
			.poll(() => dialog.evaluate((element) => getComputedStyle(element).backdropFilter))
			.toBe('blur(16px) saturate(1.8)');
	});

	for (const [name, emulate] of [
		['reduced transparency', 'transparency'],
		['forced colours', 'forced-colors']
	] as const) {
		test(`falls back to the solid surface under ${name}`, async ({ page }) => {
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
			expect(await page.evaluate(backdrops)).toEqual([]);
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
