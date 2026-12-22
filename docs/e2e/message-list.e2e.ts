import { expect, test, type Page } from '@playwright/test';

// The kit's transcript over the headless list: what the server sends, the enter motion that must
// play once, and the button back to the end.

async function load(page: Page) {
	await page.goto('/lab/message-list');
	await page.locator('main[data-hydrated]').waitFor();
}

const feed = (page: Page) => page.getByRole('feed', { name: 'Chat' });
const message = (page: Page, id: number) =>
	feed(page)
		.getByRole('article')
		.filter({ hasText: `Message ${id}:` });
const latest = (page: Page) => page.locator('[data-message-list-scroll-to-latest]');
/** A column-reverse scroller counts from the end, downwards. */
const scrollUp = (page: Page, distance: number) =>
	feed(page).evaluate((node, distance) => node.scrollBy({ top: -distance }), distance);

test('the server shows the latest messages, without the old ones', async ({ request }) => {
	const html = await (await request.get('/lab/message-list')).text();
	expect(html).toContain('Message 199:');
	expect(html).not.toContain('Message 3:');
});

test('a new message eases in once, not again on the way back', async ({ page }) => {
	await load(page);
	await expect(message(page, 199)).not.toHaveAttribute('data-entering');
	await page.getByRole('button', { name: 'Receive' }).click();
	await expect(message(page, 200)).toHaveAttribute('data-entering', 'true');
	await expect(message(page, 200)).not.toHaveAttribute('data-entering');
	await scrollUp(page, 4000);
	await expect(message(page, 200)).toHaveCount(0);
	await latest(page).click();
	await expect(message(page, 200)).toBeVisible();
	await expect(message(page, 200)).not.toHaveAttribute('data-entering');
});

test('the day stays at the top and the first unseen message is marked', async ({ page }) => {
	await load(page);
	const sticky = page.locator('[data-message-list-root] > [aria-hidden="true"]').first();
	await expect(sticky).toBeHidden();
	await scrollUp(page, 8000);
	await expect(sticky).toBeVisible();
	await expect(sticky).toHaveText(/Day [123]/);
	const divider = feed(page).getByText('New messages', { exact: true });
	await expect(divider).toHaveCount(0);
	await page.getByRole('button', { name: 'Receive' }).click();
	await latest(page).click();
	await expect(divider).toBeVisible();
});

test('the button counts what arrived while reading above', async ({ page }) => {
	await load(page);
	await expect(latest(page)).toHaveCount(0);
	await scrollUp(page, 600);
	await expect(latest(page)).toHaveAccessibleName('Scroll to the latest message');
	await page.getByRole('button', { name: 'Receive' }).click();
	await expect(latest(page)).toHaveText('1 new message');
	await latest(page).click();
	await expect(latest(page)).toHaveCount(0);
});

test('the kit bar follows the reversed scroller', async ({ page }) => {
	await load(page);
	const thumb = page.locator('[data-scroll-area-thumb]');
	const top = async () => (await thumb.boundingBox())!.y;
	const atEnd = await top();
	await scrollUp(page, 3000);
	await expect.poll(top).toBeLessThan(atEnd - 10);
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (entry) => {
		if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	await scrollUp(page, 2000);
	await page.getByRole('button', { name: 'Receive' }).click();
	expect(errors).toEqual([]);
});
