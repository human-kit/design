import { devices, expect, test, type Page } from '@playwright/test';

// What a phone pays for while an overlay moves: no layout property animated, no change of material
// while it moves, no restyle of the whole page as a panel is added to it, and no
// keyboard coming up in the middle of a push.

const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];
test.use(phone);

const LAYOUT = /^(height|width|top|left|right|bottom|inset|margin|padding|max-height|min-height)/;

async function load(page: Page, path: string) {
	await page.goto(path);
	await expect(page.locator('main[data-hydrated]')).toBeVisible();
}

/** Every property an animation or a transition moves, on any frame of the next `ms`. */
function animated(page: Page, ms: number) {
	return page.evaluate(
		(ms) =>
			new Promise<string[]>((done) => {
				const seen = new Set<string>();
				const end = performance.now() + ms;
				const frame = () => {
					for (const motion of document.getAnimations()) {
						for (const step of (motion.effect as KeyframeEffect).getKeyframes()) {
							for (const name of Object.keys(step)) {
								if (!['offset', 'computedOffset', 'easing', 'composite'].includes(name)) {
									seen.add(name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
								}
							}
						}
					}
					if (performance.now() < end) requestAnimationFrame(frame);
					else done([...seen]);
				};
				frame();
			}),
		ms
	);
}

test('a submenu is pushed into the sheet and back with nothing but compositor work', async ({
	page
}) => {
	await load(page, '/lab/adaptive');
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
	const menu = page.getByRole('menu').first();
	await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');

	for (const press of ['Send to', 'Back']) {
		const moved = animated(page, 500);
		await page.getByRole('menuitem', { name: press }).tap();
		const names = await moved;
		expect(names.length).toBeGreaterThan(0);
		// A layout property lays out on every frame; an animated `filter` keeps the whole animation
		// on the main thread.
		expect(names.filter((name) => LAYOUT.test(name) || name === 'filter')).toEqual([]);
	}
	// The sheet's card is given its own height back.
	await expect
		.poll(() => menu.locator(':scope > [data-menu-card]').evaluate((node) => node.style.height))
		.toBe('');
});

test('the glass stays the same from the first frame to the last', async ({ page }) => {
	await load(page, '/lab/adaptive');
	await page.evaluate(() => document.documentElement.setAttribute('data-material', 'glass'));
	// What every frosted box of the sheet is drawn with, on every frame: in, a push, back and out.
	await page.evaluate(() => {
		const seen = new Set<string>();
		(window as unknown as { seen: typeof seen }).seen = seen;
		const frame = () => {
			const drawer = document.querySelector('[data-drawer-content]');
			if (drawer) {
				const panes = [...drawer.querySelectorAll('.glass')].map((pane) => {
					const style = getComputedStyle(pane);
					return `${style.backdropFilter} ${style.backgroundColor}`;
				});
				// The sheet's and the Cancel's, and no third one for a submenu.
				seen.add(`${panes.length}: ${[...new Set(panes)].join(' | ')}`);
			}
			requestAnimationFrame(frame);
		};
		frame();
	});
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
	await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');
	await page.getByRole('menuitem', { name: 'Send to' }).tap();
	await page.waitForTimeout(500);
	await page.getByRole('menuitem', { name: 'Back' }).tap();
	await page.waitForTimeout(500);
	await page.getByRole('menuitem', { name: 'Cancel' }).tap();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
	expect(seen).toHaveLength(1);
	expect(seen[0]).toContain('2: blur(24px)');
});

test('a searchable submenu takes the keyboard once its card has arrived', async ({ page }) => {
	await load(page, '/lab/menu');
	await page.getByRole('button', { name: 'Account' }).tap();
	await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');
	await page.evaluate(() => {
		const early: boolean[] = [];
		(window as unknown as { early: boolean[] }).early = early;
		document.addEventListener('focusin', (event) => {
			const field = event.target as HTMLElement;
			if (!field.matches('input')) return;
			// The first focus is the menu's own, handed on at once: what counts is where it rests.
			requestAnimationFrame(() => {
				if (document.activeElement === field) {
					early.push(!!field.closest('[role="menu"][data-entering]'));
				}
			});
		});
	});
	await page.getByRole('menuitem', { name: 'Switch bank' }).tap();
	await expect(page.getByRole('searchbox', { name: 'Search banks' })).toBeFocused();
	expect(await page.evaluate(() => (window as unknown as { early: boolean[] }).early)).toEqual([
		false
	]);
});

test('a panel added to the page or taken off it does not restyle all of it', async ({ page }) => {
	await page.goto('/docs/components/menu');
	await page.waitForLoadState('networkidle');
	const cdp = await page.context().newCDPSession(page);
	const counts: number[] = [];
	cdp.on('Tracing.dataCollected', ({ value }) => {
		for (const event of value as unknown as { name: string; args?: { elementCount?: number } }[]) {
			if (event.name === 'UpdateLayoutTree') counts.push(event.args?.elementCount ?? 0);
		}
	});
	await page.evaluate(() => document.body.offsetHeight);
	await cdp.send('Tracing.start', {
		transferMode: 'ReportEvents',
		traceConfig: { includedCategories: ['devtools.timeline'] }
	});
	await page.evaluate(() => {
		const portal = document.body.appendChild(document.createElement('div'));
		// Read between the two, so that each is a style pass of its own.
		void document.body.offsetHeight;
		portal.remove();
		void document.body.offsetHeight;
	});
	const complete = new Promise((done) => cdp.once('Tracing.tracingComplete', done));
	await cdp.send('Tracing.end');
	await complete;
	const elements = await page.evaluate(() => document.getElementsByTagName('*').length);
	expect(elements).toBeGreaterThan(500);
	expect(Math.max(0, ...counts)).toBeLessThan(elements / 4);
});

test('a popover opened by a held finger is placed once, and does not chase its trigger', async ({
	page
}) => {
	await load(page, '/lab/adaptive');
	const trigger = page.getByRole('button', { name: 'Forced popover' });
	const box = (await trigger.boundingBox())!;
	const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
	await page.evaluate(() => {
		const places = new Set<string>();
		(window as unknown as { places: Set<string> }).places = places;
		const frame = () => {
			const panel = document.querySelector<HTMLElement>('[data-presentation="popover"]');
			if (panel?.style.left) places.add(`${panel.style.left} ${panel.style.top}`);
			requestAnimationFrame(frame);
		};
		frame();
	});
	// As a finger does: down, long enough for the press to shrink the button, and up.
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
	await page.waitForTimeout(200);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await expect(page.getByRole('menu')).toBeVisible();
	await page.waitForTimeout(600);
	const places = await page.evaluate(() => [
		...(window as unknown as { places: Set<string> }).places
	]);
	expect(places).toHaveLength(1);
});

// Each opening mounts a new card. Marked against the one before, the rows' own box faded away with
// the new card inside it.
test('a submenu opened again after Back is there to see', async ({ page }) => {
	await page.goto('/lab/adaptive');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();

	/** The least opacity from the card up to the page: a faded box hides what it holds. */
	const seen = () =>
		page
			.locator('[role="menu"] [role="menu"]')
			.last()
			.evaluate((menu) => {
				let least = 1;
				for (let box = menu.querySelector('[data-menu-body]'); box; box = box.parentElement)
					least = Math.min(least, Number(getComputedStyle(box).opacity));
				return least;
			});

	for (let turn = 0; turn < 3; turn++) {
		await page.getByRole('menuitem', { name: 'Send to' }).tap();
		const back = page.getByRole('menuitem', { name: 'Back' });
		await expect(back).toBeVisible();
		// Past the card's way in and the fade under it.
		await page.waitForTimeout(500);
		expect(await seen(), `opening ${turn + 1}`).toBe(1);
		await back.tap();
		await expect(back).toHaveCount(0);
		// Long enough for the sheet to settle and drop its marks, as between two presses of a person.
		await page.waitForTimeout(400);
	}
	// Nothing of the menu is left faded once the submenu is gone.
	await expect(page.locator('[data-menu-body]')).toHaveCSS('opacity', '1');
	await expect(page.getByRole('menuitem', { name: 'Send to' })).toBeVisible();
});

test('a sheet is a layer before it sets off, and paints no bleed past its edge', async ({
	page
}) => {
	await load(page, '/lab/adaptive');
	await page.getByRole('button', { name: 'New patient' }).tap();
	const sheet = page.locator('[data-drawer-content]');
	await expect(sheet).toHaveCSS('will-change', 'translate');
	await expect(page.locator('[data-drawer-overlay]')).toHaveCSS('will-change', 'opacity');
	// Clipped by the corners, it would still be painted, and the focus could scroll the sheet to it.
	await expect(sheet.locator('[data-drawer-bleed]')).toBeHidden();
	expect(await sheet.evaluate((node) => node.scrollHeight - node.clientHeight)).toBe(0);
});

// A finger rewrites the panel's variables on every frame: passed down, everything the sheet holds
// would be restyled with each one.
test('the place of a dragged sheet is not passed down to what it holds', async ({ page }) => {
	await load(page, '/lab/drawer-options');
	await page.getByRole('button', { name: 'Long sheet' }).tap();
	const sheet = page.locator('[data-drawer-content]');
	await expect(sheet).not.toHaveAttribute('data-entering');
	await expect(sheet).toHaveCSS('translate', '0px');
	const box = (await sheet.boundingBox())!;
	const x = box.x + box.width / 2;
	const cdp = await page.context().newCDPSession(page);
	const touch = (type: 'touchStart' | 'touchMove', y: number) =>
		cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y }] });
	await touch('touchStart', box.y + 8);
	for (let step = 1; step <= 6; step++) await touch('touchMove', box.y + 8 + step * 15);
	await expect(sheet).toHaveAttribute('data-swiping');

	const read = (node: Element) => {
		const style = getComputedStyle(node);
		return [
			'--drawer-swipe-movement-x',
			'--drawer-swipe-movement-y',
			'--drawer-swipe-progress',
			'--drawer-swipe-strength',
			'--drawer-overdrag',
			'--drawer-snap-point-offset',
			'--snap-y'
		].map((name) => style.getPropertyValue(name).trim());
	};
	const own = await sheet.evaluate(read);
	expect(own.filter((value) => value === '')).toEqual([]);
	expect(parseFloat(own[1])).toBeGreaterThan(0);
	const held = await sheet.getByText('Visit 1', { exact: true }).evaluate(read);
	expect(held.filter((value) => value !== '')).toEqual([]);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
});

test('a sheet with snap points still rests on its own', async ({ page }) => {
	await load(page, '/lab/drawer-options');
	for (const side of ['top', 'right', 'bottom', 'left']) {
		await page.getByRole('button', { name: `Snap ${side}` }).tap();
		const sheet = page.locator('[data-drawer-content]');
		await expect(sheet).not.toHaveAttribute('data-entering');
		const offset = await sheet.evaluate((node: HTMLElement) =>
			node.style.getPropertyValue('--drawer-snap-point-offset')
		);
		expect(parseFloat(offset), side).not.toBe(0);
		const place = side === 'left' || side === 'right' ? offset : `0px ${offset}`;
		await expect(sheet).toHaveCSS('translate', place);
		await page.keyboard.press('Escape');
		await expect(sheet).toHaveCount(0);
	}
});

// Hung on the left or the top, a half-open panel shows its far half: what it holds has to start in
// view all the same, and stand still while a drag uncovers the rest.
for (const { side, axis } of [
	{ side: 'left', axis: 'x' },
	{ side: 'top', axis: 'y' }
] as const) {
	test(`a half-open sheet on the ${side} shows the start of what it holds`, async ({ page }) => {
		await load(page, '/lab/drawer-options');
		await page.getByRole('button', { name: `Snap ${side}` }).tap();
		const sheet = page.locator('[data-drawer-content]');
		const title = sheet.getByRole('heading', { name: `Snap ${side}` });
		const start = async () => (await title.boundingBox())![axis];
		await expect(sheet).not.toHaveAttribute('data-entering');
		await expect.poll(start).toBeGreaterThan(12);
		await expect.poll(start).toBeLessThan(60);
		const visit = sheet.getByText('Visit 1', { exact: true });
		await expect(visit).toBeInViewport({ ratio: side === 'top' ? 1 : 0.1 });
		await page.waitForTimeout(500);
		const rest = await start();

		// By the title: the library leaves a finger in the body to its scroll.
		const box = (await title.boundingBox())!;
		const from = { x: box.x + 10, y: box.y + box.height / 2 };
		const at = (by: number) => ({ ...from, [axis]: from[axis] + by });
		const cdp = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove', by: number) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [at(by)] });
		await touch('touchStart', 0);
		for (let step = 1; step <= 8; step++) await touch('touchMove', step * 12);
		await expect(sheet).toHaveAttribute('data-swiping');
		expect(Math.abs((await start()) - rest), 'while it opens').toBeLessThan(1);
		// Pulled back past where it rested, it takes its content along.
		for (let step = 7; step >= -5; step--) await touch('touchMove', step * 12);
		expect(await start(), 'while it closes').toBeLessThan(rest - 20);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	});
}

// WebKit drops a starting style that reads a custom property left at its registered value, as
// Tailwind's `translate-x-*` does, and the card then appears with no push. Chromium, which runs
// these tests, does not: read from the style sheet instead.
test("a submenu's way in does not depend on a variable in its starting style", async ({ page }) => {
	await load(page, '/lab/adaptive');
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
	await expect(page.getByRole('dialog')).not.toHaveAttribute('data-entering');
	await page.getByRole('menuitem', { name: 'Send to' }).tap();
	const starts = await page
		.locator('[role="menu"] [role="menu"]')
		.last()
		.evaluate((card) => {
			const wanted = [...card.classList]
				.filter((name) => name.includes('starting:'))
				.map((name) => `.${CSS.escape(name)}`);
			const found: string[] = [];
			const walk = (rules: CSSRuleList) => {
				for (const rule of rules) {
					if (
						rule instanceof CSSStyleRule &&
						wanted.some((selector) => rule.selectorText.startsWith(selector))
					) {
						found.push(rule.cssText);
					} else if ('cssRules' in rule) walk(rule.cssRules as CSSRuleList);
				}
			};
			for (const sheet of document.styleSheets) walk(sheet.cssRules);
			return found;
		});
	const declarations = starts.map((text) => text.slice(text.indexOf('{')));
	expect(declarations.filter((text) => text.includes('translate:')).length).toBeGreaterThan(0);
	expect(declarations.filter((text) => /translate:[^;}]*var\(/.test(text))).toEqual([]);
});

for (const [name, side] of [
	['right', 1],
	['left', -1]
] as const) {
	// 28px and a fade, as beside a page on a desktop, read as a blink on a phone, where the panel
	// is as wide as the screen.
	test(`on a phone the ${name} panel travels its whole width, solid`, async ({ page }) => {
		await load(page, '/lab/overlays');
		await page.evaluate(() => {
			const seen: { x: number; opacity: string }[] = [];
			(window as unknown as { seen: typeof seen }).seen = seen;
			const tick = () => {
				const panel = document.querySelector('[data-drawer-content]');
				if (panel) {
					seen.push({
						x: panel.getBoundingClientRect().x,
						opacity: getComputedStyle(panel).opacity
					});
				}
				requestAnimationFrame(tick);
			};
			tick();
		});
		const panel = page.locator('[data-drawer-content]');
		const read = () =>
			page.evaluate(() => {
				const { seen } = window as unknown as { seen: { x: number; opacity: string }[] };
				return seen.splice(0);
			});
		await page.getByRole('button', { name: `Drawer ${name}`, exact: true }).tap();
		await expect(panel).toBeVisible();
		await panel.evaluate((node) => Promise.all(node.getAnimations().map((run) => run.finished)));
		const { x: rest, width } = (await panel.boundingBox())!;
		const entering = await read();
		await page.keyboard.press('Escape');
		await expect(panel).toHaveCount(0);
		const leaving = await read();
		for (const frames of [entering, leaving]) {
			expect(Math.max(...frames.map(({ x }) => (x - rest) * side))).toBeGreaterThan(width * 0.6);
			expect(new Set(frames.map(({ opacity }) => opacity))).toEqual(new Set(['1']));
		}
	});
}

// The way out was a whole panel past the finger: let go half way, what was in view left in two
// frames. It ends where the panel is just out of view, and takes the exit's own time to get there.
for (const { name, axis } of [
	{ name: 'Open patient', axis: 'x' },
	{ name: 'Lab results', axis: 'y' }
] as const) {
	test(`${name}, let go half way, leaves no further than the edge`, async ({ page }) => {
		await page.goto('/docs/components/drawer');
		await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
		await page.locator('article').getByRole('button', { name }).first().tap();
		const panel = page.getByRole('dialog');
		await expect(panel).toBeVisible();
		await expect(panel).not.toHaveAttribute('data-entering');
		await expect
			.poll(() => panel.evaluate((node) => node.getAnimations().length), { timeout: 5000 })
			.toBe(0);
		const box = (await panel.boundingBox())!;
		const along = axis === 'x' ? box.width : box.height;
		const at = (moved: number) =>
			axis === 'x'
				? { x: box.x + 40 + moved, y: box.y + 24 }
				: { x: box.x + box.width / 2, y: box.y + 24 + moved };
		const cdp = await page.context().newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', moved?: number) =>
			cdp.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: moved === undefined ? [] : [at(moved)]
			});
		// The exit is held at its first frame, so nothing here depends on how fast the machine is.
		await panel.evaluate((node) => {
			node.addEventListener('transitionrun', (event) => {
				if (event.target !== node || !node.hasAttribute('data-exiting')) return;
				for (const animation of node.getAnimations()) animation.pause();
			});
		});
		await touch('touchStart', 0);
		for (let step = 1; step <= 20; step++) {
			await touch('touchMove', (along * 0.65 * step) / 20);
			await page.waitForTimeout(12);
		}
		await page.waitForTimeout(150);
		await touch('touchEnd');
		await expect(panel).toHaveAttribute('data-exiting', 'true');
		const shown = await panel.evaluate(async (node, axis) => {
			const move = () =>
				node
					.getAnimations()
					.find((animation) => (animation as CSSTransition).transitionProperty === 'translate');
			while (move()?.playState !== 'paused') await new Promise(requestAnimationFrame);
			const animation = move()!;
			const inView = (time: number) => {
				animation.currentTime = time;
				const { x, y } = node.getBoundingClientRect();
				return axis === 'x' ? innerWidth - x : innerHeight - y;
			};
			const end = Number(animation.effect!.getComputedTiming().endTime);
			return { start: inView(0), quarter: inView(end / 4), end: inView(end - 0.01) };
		}, axis);
		expect(shown.start).toBeGreaterThan(60);
		// A quarter of the way through it is still in view, and at the end only just out of it.
		expect(shown.quarter).toBeGreaterThan(10);
		expect(shown.end).toBeLessThanOrEqual(1);
		expect(shown.end).toBeGreaterThan(-40);
	});
}
