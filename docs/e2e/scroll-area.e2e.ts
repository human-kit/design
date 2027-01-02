import { expect, test, type Locator, type Page } from '@playwright/test';

// The scroll area over the headless parts: the native scroller with the kit's bar over it.

async function load(page: Page) {
	await page.goto('/lab/scroll-area');
	await page.locator('main[data-hydrated]').waitFor();
}

const viewport = (page: Page, name: string) => page.getByRole('region', { name });
const bar = (page: Page, id: string, orientation = 'vertical') =>
	page.getByTestId(id).locator(`[data-scroll-area-scrollbar][data-orientation="${orientation}"]`);

test('a region that overflows takes the focus and has a bar for when it scrolls', async ({
	page
}) => {
	await load(page);
	await expect(viewport(page, 'Patients')).toHaveAttribute('tabindex', '0');
	await expect(bar(page, 'tall')).toHaveCSS('opacity', '0');
	await expect(bar(page, 'short')).toHaveCSS('visibility', 'hidden');
	await expect(viewport(page, 'Notes')).not.toHaveAttribute('tabindex');
	await viewport(page, 'Patients').focus();
	await page.keyboard.press('End');
	await expect(viewport(page, 'Patients')).not.toHaveAttribute('data-overflow-y-end');
	await expect(viewport(page, 'Patients')).toHaveAttribute('data-overflow-y-start');
});

test('a padding on the area pads the content, and the old attributes stay', async ({ page }) => {
	await load(page);
	const region = viewport(page, 'Patients');
	await expect(region).toHaveCSS('padding-top', '0px');
	await expect(region.locator('[data-scroll-area-content]')).toHaveCSS('padding-top', '12px');
	await expect(region).toHaveAttribute('data-more-end', 'true');
	await expect(region).not.toHaveAttribute('data-more-start');
	await region.focus();
	await page.keyboard.press('End');
	await expect(region).toHaveAttribute('data-more-start', 'true');
	await expect(region).not.toHaveAttribute('data-more-end');
});

test('a row lays out by its content class and scrolls sideways', async ({ page }) => {
	await load(page);
	const row = viewport(page, 'Days');
	expect(await row.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
	await row.evaluate((node) => (node.scrollLeft = 40));
	await expect(bar(page, 'wide', 'horizontal')).toHaveCSS('opacity', '1');
});

test('the bar does not move the content when the page hydrates', async ({ page, browser }) => {
	await load(page);
	const hydrated = await page.getByTestId('tall').locator('li').first().boundingBox();
	const still = await browser.newPage({ javaScriptEnabled: false });
	await still.goto(page.url());
	await expect(still.getByTestId('tall').locator('li').first()).toBeVisible();
	const served = await still.getByTestId('tall').locator('li').first().boundingBox();
	expect(served!.width).toBeLessThanOrEqual(hydrated!.width);
	// With no script the browser's own bar is there.
	await expect(still.getByRole('region', { name: 'Patients' })).not.toHaveCSS(
		'scrollbar-width',
		'none'
	);
	await still.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => {
		if (['error', 'warning'].includes(message.type())) errors.push(message.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	expect(errors).toEqual([]);
});

const clip = (page: Page, id: string) =>
	bar(page, id)
		.locator('[data-scroll-area-thumb]')
		.evaluate((node) => getComputedStyle(node).clipPath);

test('the thumb shows while scrolling and fades at rest', async ({ page }) => {
	await load(page);
	await viewport(page, 'Patients').evaluate((node) => (node.scrollTop = 30));
	await expect(bar(page, 'tall')).toHaveCSS('opacity', '1');
	await expect(bar(page, 'tall')).toHaveCSS('opacity', '0', { timeout: 3000 });
});

test('a mouse near the edge brings the bar, wider', async ({ page }) => {
	await load(page);
	const area = (await viewport(page, 'Patients').boundingBox())!;
	const slim = await clip(page, 'tall');
	await page.mouse.move(area.x + area.width - 6, area.y + 40);
	await expect(bar(page, 'tall')).toHaveAttribute('data-near');
	await expect(bar(page, 'tall')).toHaveCSS('opacity', '1');
	await expect.poll(() => clip(page, 'tall')).not.toBe(slim);
	await page.mouse.move(area.x + 20, area.y + 40);
	await expect(bar(page, 'tall')).not.toHaveAttribute('data-near');
});

test('a wheel against the end shrinks the thumb, and it springs back', async ({ page }) => {
	await load(page);
	const area = (await viewport(page, 'Patients').boundingBox())!;
	await page.mouse.move(area.x + 40, area.y + 40);
	const rest = await clip(page, 'tall');
	for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -60);
	await expect(bar(page, 'tall')).toHaveAttribute('data-pulled');
	expect(await clip(page, 'tall')).not.toBe(rest);
	await expect(bar(page, 'tall')).not.toHaveAttribute('data-pulled');
});

test('on a rounded area the track ends where the corners do', async ({ page }) => {
	await page.goto('/lab/new/scroll-area');
	await page.locator('main[data-hydrated]').waitFor();
	const gap = await page
		.locator('[data-scroll-area-scrollbar][data-orientation="vertical"] > *')
		.first()
		.evaluate((thumb) => {
			const area = thumb.parentElement!.parentElement!;
			return {
				radius: parseFloat(getComputedStyle(area).borderTopRightRadius),
				top: thumb.getBoundingClientRect().top - area.getBoundingClientRect().top
			};
		});
	expect(gap.radius).toBeGreaterThan(8);
	expect(gap.top).toBeGreaterThanOrEqual(gap.radius - 0.5);
});

test('a faded area that stops overflowing while scrolled drops its fades', async ({ page }) => {
	const fades = (region: Locator) =>
		region.evaluate((node) =>
			['--scroll-fade-start', '--scroll-fade-end'].map(
				(name) => getComputedStyle(node).getPropertyValue(name) !== '0px'
			)
		);
	// One that scrolls down, and one that scrolls sideways.
	for (const [path, name, rows] of [
		['/lab/scroll-area', 'Patients', 'li'],
		['/docs/components/scroll-area', 'Clinics', '[data-scroll-area-content] > span']
	]) {
		await page.goto(path);
		await page.waitForFunction(
			() =>
				'hydrated' in document.documentElement.dataset ||
				!!document.querySelector('main[data-hydrated]')
		);
		const region = viewport(page, name);
		await region.scrollIntoViewIfNeeded();
		await region.evaluate((node) => node.scrollTo(60, 60));
		await expect.poll(() => fades(region)).toEqual([true, true]);
		await region
			.locator(rows)
			.evaluateAll((nodes) =>
				nodes.slice(2).forEach((node) => ((node as HTMLElement).style.display = 'none'))
			);
		await expect(region).toHaveAttribute('data-fits');
		await expect.poll(() => fades(region)).toEqual([false, false]);
	}
});
