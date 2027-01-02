import { expect, test, type Page } from '@playwright/test';

// A panel closed while it was still coming in jumped to full opacity and then faded: its way in
// and its way out were keyframes, and a keyframe starts from its own first frame. Opened again
// while going out, it started from nothing. They are transitions now, which leave from where the
// panel is. The motion is slowed tenfold so the close lands inside the enter on any machine, and
// the panel's opacity is read on every frame.

const panels = [
	{ name: 'popover', path: '/docs/components/popover', trigger: 'button[aria-haspopup="dialog"]' },
	{ name: 'menu', path: '/docs/components/menu', trigger: 'button[aria-haspopup="menu"]' },
	{ name: 'select', path: '/docs/components/select', trigger: '[role="combobox"]' },
	{ name: 'dialog', path: '/docs/components/dialog', trigger: 'button[aria-haspopup="dialog"]' },
	{ name: 'date picker', path: '/docs/components/date-picker', trigger: 'button[aria-haspopup]' },
	{
		name: 'time picker',
		path: '/docs/components/time-picker',
		trigger: 'button[aria-haspopup="dialog"]'
	},
	{
		name: 'command palette',
		path: '/docs/components/command-palette',
		trigger: 'button:has-text("Open the palette")'
	}
];

async function slow(page: Page, rate: number) {
	const session = await page.context().newCDPSession(page);
	await session.send('Animation.enable');
	await session.send('Animation.setPlaybackRate', { playbackRate: rate });
}

/** Records the opacity of the panel (the last overlay surface in the page) on every frame. */
async function record(page: Page) {
	await page.evaluate(() => {
		const frames: number[] = [];
		(window as unknown as { overlayFrames: number[] }).overlayFrames = frames;
		const sample = () => {
			const all = document.querySelectorAll('.bg-overlay');
			const panel = all[all.length - 1];
			if (panel) frames.push(Number(getComputedStyle(panel).opacity));
			requestAnimationFrame(sample);
		};
		sample();
	});
}

const frames = (page: Page) =>
	page.evaluate(() => (window as unknown as { overlayFrames: number[] }).overlayFrames);

for (const panel of panels) {
	test(`${panel.name}: closed while it comes in, it fades from where it is`, async ({ page }) => {
		await page.goto(panel.path);
		await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
		const trigger = page.locator(`article .doc-block ${panel.trigger}`).first();
		await trigger.scrollIntoViewIfNeeded();
		// A dialog shows within 60ms: slowed this far that is three seconds, room for the key.
		await slow(page, 0.02);
		await record(page);
		await trigger.click();
		// Part of the way in.
		await page.waitForFunction(() => {
			const seen = (window as unknown as { overlayFrames: number[] }).overlayFrames;
			return seen.length > 0 && seen[seen.length - 1] > 0.15;
		});
		await page.keyboard.press('Escape');
		await page.waitForTimeout(400);
		const seen = await frames(page);
		expect(seen.length).toBeGreaterThan(3);
		// It never got all the way in, so no frame may show it there.
		expect(Math.max(...seen)).toBeLessThan(0.9);
	});
}

for (const panel of panels.filter((panel) => !['dialog', 'command palette'].includes(panel.name))) {
	test(`${panel.name}: opened again while it goes out, it comes back from where it is`, async ({
		page
	}) => {
		await page.goto(panel.path);
		await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
		const trigger = page.locator(`article .doc-block ${panel.trigger}`).first();
		await trigger.scrollIntoViewIfNeeded();
		// Only the way out is stretched, not the playback rate: the primitive takes a leaving panel
		// off after the panel's own computed time, on the wall clock, so a slowed clock leaves the
		// second press 150ms to land. Stretched, it has seconds on any machine.
		await page.addStyleTag({
			content:
				'.bg-overlay[data-exiting] { transition-duration: 20s !important; transition-timing-function: linear !important; }'
		});
		await trigger.click();
		const open = page.locator('.bg-overlay').last();
		await expect(open).toHaveCSS('opacity', '1');
		await open.evaluate((element) => element.setAttribute('data-first', ''));
		await record(page);
		await page.keyboard.press('Escape');
		await page.waitForFunction(() => {
			const seen = (window as unknown as { overlayFrames: number[] }).overlayFrames;
			return seen.length > 0 && seen[seen.length - 1] < 0.95;
		});
		await trigger.click();
		// The same panel comes back, not another one in its place.
		const back = page.locator('.bg-overlay[data-first]');
		await expect(back).not.toHaveAttribute('data-exiting');
		await expect(back).toHaveCSS('opacity', '1');
		const seen = await frames(page);
		expect(seen.length).toBeGreaterThan(3);
		// Barely on its way out when it was called back: it is never near gone.
		expect(Math.min(...seen)).toBeGreaterThan(0.5);
	});
}

test('tooltip: left while it comes in, it fades from where it is', async ({ page }) => {
	await page.goto('/docs/components/tooltip');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const trigger = page.locator('article .doc-block button[aria-label="Print"]').first();
	await trigger.scrollIntoViewIfNeeded();
	await slow(page, 0.1);
	await page.evaluate(() => {
		const frames: number[] = [];
		(window as unknown as { overlayFrames: number[] }).overlayFrames = frames;
		const sample = () => {
			const tip = document.querySelector('[role="tooltip"]');
			if (tip) frames.push(Number(getComputedStyle(tip).opacity));
			requestAnimationFrame(sample);
		};
		sample();
	});
	await trigger.hover();
	await page.waitForFunction(() => {
		const seen = (window as unknown as { overlayFrames: number[] }).overlayFrames;
		return seen.length > 0 && seen[seen.length - 1] > 0.15;
	});
	await page.mouse.move(5, 5);
	await page.waitForTimeout(400);
	const seen = await frames(page);
	expect(seen.length).toBeGreaterThan(3);
	expect(Math.max(...seen)).toBeLessThan(0.9);
});
