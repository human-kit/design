import { expect, test, type Page } from '@playwright/test';

// The meter over the headless parts: its name, its words and its colour, in the server's HTML
// and in the page.

async function load(page: Page) {
	await page.goto('/lab/meter');
	await page.locator('main[data-hydrated]').waitFor();
}

/** The colour a token paints, to compare with what a fill computes to. */
const token = (page: Page, name: string) =>
	page.evaluate((name) => {
		const probe = document.body.appendChild(document.createElement('i'));
		probe.style.background = `var(${name})`;
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	}, name);

const fill = (page: Page, id: string) => page.getByTestId(id).locator('[data-meter-indicator]');

test('the fill follows the status, and stays primary with no bounds', async ({ page }) => {
	await load(page);
	await expect(fill(page, 'plain')).toHaveCSS(
		'background-color',
		await token(page, '--primary-ink')
	);
	await expect(fill(page, 'judged')).toHaveCSS(
		'background-color',
		await token(page, '--danger-ink')
	);
	await expect(fill(page, 'forced')).toHaveCSS(
		'background-color',
		await token(page, '--primary-ink')
	);
	await page.getByRole('button', { name: 'Free space' }).click();
	await expect(fill(page, 'judged')).toHaveCSS(
		'background-color',
		await token(page, '--success-ink')
	);
});

test('a bad value is said in words, a good one and a plain one are not', async ({ page }) => {
	await load(page);
	await expect(page.getByRole('meter', { name: 'Documents' })).toHaveAttribute(
		'aria-valuetext',
		'95%, critical'
	);
	await expect(page.getByRole('meter', { name: 'Seats taken' })).toHaveAttribute(
		'aria-valuetext',
		'64%'
	);
});

test('the steps fill in turn and the ring draws its arc', async ({ page }) => {
	await load(page);
	const steps = page.getByTestId('steps').locator('[data-meter-segment]');
	await expect(steps).toHaveCount(4);
	await expect(page.getByTestId('steps').locator('[data-filled]')).toHaveCount(2);
	const arc = page.getByTestId('ring').locator('circle').nth(1);
	await expect(arc).toHaveCSS('stroke', await token(page, '--danger-ink'));
});

test('the server sends the name, the value and the fill', async ({ request }) => {
	const html = await (await request.get('/lab/meter')).text();
	const root = html.match(/<div[^>]*data-testid="judged"[^>]*>/)![0];
	const id = root.match(/aria-labelledby="([^"]+)"/)![1];
	expect(html).toContain(`id="${id}"`);
	expect(root).toContain('aria-valuetext="95%, critical"');
	expect(root).toContain('data-status="critical"');
	expect(html).toContain('width: 95%');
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

const count = (page: Page, id: string) => page.getByTestId(id).locator('[data-meter-count]');
const drawn = (page: Page, id: string) =>
	page
		.getByTestId(id)
		.locator('[data-meter-gauge]')
		.evaluate((node) => Number(getComputedStyle(node).getPropertyValue('--meter-n')));

test('it counts its way to a new value', async ({ page }) => {
	await load(page);
	await expect.poll(() => drawn(page, 'judged')).toBe(0.95);
	await expect(count(page, 'judged')).toHaveText('95%');
	await page.getByRole('button', { name: 'Free space' }).click();
	// Between the two on the way.
	await expect.poll(() => drawn(page, 'judged')).toBeLessThan(0.95);
	await expect.poll(() => drawn(page, 'judged')).toBe(0.4);
	await expect(count(page, 'judged')).toHaveText('40%');
});

test('what was painted stays, however late the script is', async ({ page }) => {
	await page.route('**/*', async (route) => {
		if (route.request().resourceType() === 'script')
			await new Promise((resolve) => setTimeout(resolve, 600));
		await route.continue();
	});
	await page.addInitScript(() => {
		const read = ((window as unknown as { read: string[] }).read = [] as string[]);
		const look = () => {
			const text = document.querySelector('[data-testid="judged"] [data-meter-count]')?.textContent;
			if (text && read.at(-1) !== text) read.push(text);
			requestAnimationFrame(look);
		};
		look();
	});
	await page.goto('/lab/meter', { waitUntil: 'commit' });
	await expect(count(page, 'judged')).toHaveText('95%');
	await expect(count(page, 'judged')).toHaveCSS('opacity', '1');
	// On a build the text can be there a moment before the stylesheet, with nothing painted yet.
	await expect.poll(() => drawn(page, 'judged')).toBe(0.95);
	await page.locator('main[data-hydrated]').waitFor();
	await page.waitForTimeout(300);
	expect(await page.evaluate(() => (window as unknown as { read: string[] }).read)).toEqual([
		'95%'
	]);
});

test('one below the fold fills when it is seen', async ({ page }) => {
	await page.setViewportSize({ width: 800, height: 120 });
	await load(page);
	const id = await page
		.locator('[data-meter-root]')
		.evaluateAll(
			(list) =>
				list.findLast((node) => node.getBoundingClientRect().top > innerHeight)!.dataset.testid!
		);
	await expect.poll(() => drawn(page, id)).toBe(0);
	// Empty only to the eye: the text and the name of the value are the real one.
	const real = (await page.getByTestId(id).getAttribute('aria-valuetext'))!.split(',')[0];
	const number = page.getByTestId(id).locator('[data-meter-count]');
	await expect(number).toHaveText(real);
	await expect(number).toHaveAttribute('data-drawing', '0%');
	await expect(page.getByTestId(id)).not.toContainText(/(^|\D)0%/);
	// And on paper, to the eye too.
	await page.emulateMedia({ media: 'print' });
	expect(await drawn(page, id)).toBeGreaterThan(0);
	{
		const painted = await number.evaluate((node) => getComputedStyle(node, '::after').content);
		expect(painted).toBe('none');
	}
	await page.emulateMedia({ media: 'screen' });
	await page.getByTestId(id).scrollIntoViewIfNeeded();
	await expect.poll(() => drawn(page, id)).toBeGreaterThan(0.1);
});

test('with less motion, or no script, the value is simply there', async ({ page, browser }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page);
	await expect(count(page, 'judged')).toHaveText('95%');
	await expect(count(page, 'judged')).toHaveCSS('opacity', '1');
	const still = await browser.newPage({ javaScriptEnabled: false });
	await still.goto(page.url());
	await expect(count(still, 'judged')).toHaveText('95%');
	await expect(count(still, 'judged')).toHaveCSS('opacity', '1');
	const track = (await still.getByTestId('judged').locator('[data-meter-track]').boundingBox())!;
	const bar = (await still.getByTestId('judged').locator('[data-meter-indicator]').boundingBox())!;
	// The fill is its whole width, slid in by the share still to go.
	expect(bar.x + bar.width - track.x).toBeCloseTo(track.width * 0.95, 0);
	await still.close();
});
