import { devices, expect, test, type Page } from '@playwright/test';

// What a phone pays for while an overlay moves: no layout property animated, no frosted glass
// worked out on every frame, no restyle of the whole page as a panel is added to it, and no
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
	// The sheet is given its own height back.
	await expect.poll(() => menu.evaluate((node) => (node as HTMLElement).style.height)).toBe('');
});

test('the glass gives way while the sheet moves and comes back when it is still', async ({
	page
}) => {
	await load(page, '/lab/adaptive');
	await page.evaluate(() => document.documentElement.setAttribute('data-material', 'glass'));
	// What the Cancel card is drawn with, on every frame of the way in.
	await page.evaluate(() => {
		const seen: [boolean, string][] = [];
		(window as unknown as { seen: typeof seen }).seen = seen;
		const frame = () => {
			const card = document.querySelector('[data-menu-cancel-card]');
			const drawer = card?.closest('[data-drawer-content]');
			if (card && drawer) {
				seen.push([drawer.getAnimations().length > 0, getComputedStyle(card).backdropFilter]);
			}
			requestAnimationFrame(frame);
		};
		frame();
	});
	await page.getByRole('button', { name: 'Appointment', exact: true }).tap();
	const cancel = page.locator('[data-menu-cancel-card]');
	await expect
		.poll(() => cancel.evaluate((node) => getComputedStyle(node).backdropFilter))
		.toContain('blur(8px)');
	const moving = await page.evaluate(() =>
		(window as unknown as { seen: [boolean, string][] }).seen.filter(([inMotion]) => inMotion)
	);
	expect(moving.length).toBeGreaterThan(0);
	expect(moving.filter(([, filter]) => filter !== 'none')).toEqual([]);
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
