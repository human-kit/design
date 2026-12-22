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
		.evaluate((node) => Number(getComputedStyle(node).getPropertyValue('--meter-now')));

test('seen, it fills and counts up to the value, and moves on to a new one', async ({ page }) => {
	await load(page);
	await expect.poll(() => drawn(page, 'judged')).toBe(0.95);
	await expect(count(page, 'judged')).toHaveText('95%');
	await page.getByRole('button', { name: 'Free space' }).click();
	// Between the two on the way.
	await expect.poll(() => drawn(page, 'judged')).toBeLessThan(0.95);
	await expect.poll(() => drawn(page, 'judged')).toBe(0.4);
	await expect(count(page, 'judged')).toHaveText('40%');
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
