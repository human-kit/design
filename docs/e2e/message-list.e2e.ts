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

// The demo of the docs: it has a field to send from and a time on each message.
async function chat(page: Page) {
	await page.goto('/lab/new/message-list');
	const root = page
		.locator('[data-message-list-root]')
		.filter({ has: page.getByRole('feed', { name: 'Lucía Fernández' }) });
	const field = root.locator('xpath=..').getByRole('textbox', { name: 'Message' });
	// Hydrated once the field answers.
	await expect(async () => {
		await field.fill('On my way');
		await expect(root.locator('xpath=..').getByRole('button', { name: 'Send' })).toBeEnabled({
			timeout: 500
		});
	}).toPass();
	return { root, field };
}

test('a sent message rises whole from the field, and the answer comes after it lands', async ({
	page
}) => {
	const { root, field } = await chat(page);
	await field.scrollIntoViewIfNeeded();
	const from = (await field.boundingBox())!.y;
	// Read as it appears: a busy machine is already part of the way up by the next question.
	await root.evaluate((node) => {
		new MutationObserver((_, watch) => {
			const bubble = node.querySelector('[data-message-flight] > *');
			if (!bubble) return;
			node.setAttribute('data-takeoff', String(bubble.getBoundingClientRect().y));
			watch.disconnect();
		}).observe(node, { childList: true, subtree: true });
	});
	await field.press('Enter');
	const flight = root.locator('[data-message-flight]');
	// In the top layer, so neither the list nor the field cuts it, and it starts down at the field.
	expect(await flight.evaluate((node) => node.matches(':popover-open'))).toBe(true);
	expect(Number(await root.getAttribute('data-takeoff'))).toBeGreaterThan(from - 30);
	await expect(root.getByText('Writing…')).toHaveCount(0);
	await expect(flight).toHaveCount(0);
	await expect(
		root.getByRole('article').filter({ hasText: 'On my way' }).locator('[data-message-body]')
	).toBeVisible();
	await expect(root.getByText('Writing…')).toHaveCount(1);
	await expect(root.getByText('Perfect, thank you.')).toBeVisible();
});

test('a mouse sees the time of the message under it', async ({ page }) => {
	const { root } = await chat(page);
	const first = root.getByRole('article').filter({ hasText: 'They are in.' });
	const time = first.getByText('09:12');
	await expect(time).toHaveCSS('opacity', '0');
	await first.hover();
	await expect(time).toHaveCSS('opacity', '1');
	await expect(time).toBeInViewport();
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 760 } });

	test('a swipe draws the messages aside to show their times, and they spring back', async ({
		page
	}) => {
		const { root } = await chat(page);
		const last = root.getByRole('article').filter({ hasText: 'They are in.' });
		await last.scrollIntoViewIfNeeded();
		const time = last.getByText('09:12');
		await expect(time).not.toBeInViewport({ ratio: 1 });
		const box = (await last.boundingBox())!;
		const touch = await page.context().newCDPSession(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
			touch.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: x === undefined ? [] : [{ x, y: box.y + box.height / 2 }]
			});
		await send('touchStart', 300);
		for (let step = 1; step <= 8; step++) await send('touchMove', 300 - step * 15);
		await expect(time).toBeInViewport({ ratio: 1 });
		await send('touchEnd');
		await expect.poll(async () => (await last.boundingBox())!.x).toBeCloseTo(box.x, 0);
	});
});

test('the edges blur only where the messages go on', async ({ page }) => {
	await load(page);
	const edge = (side: string) => page.locator(`[data-scroll-edge="${side}"]`);
	await expect(edge('top')).toHaveAttribute('data-more', 'true');
	await expect(edge('bottom')).toHaveAttribute('data-more', 'false');
	await scrollUp(page, 600);
	await expect(edge('bottom')).toHaveAttribute('data-more', 'true');
	await expect(edge('bottom').locator('[data-wash]')).toHaveCSS('opacity', '1');
});

test('the edges are square on the side where something else stands in the box', async ({
	page
}) => {
	await page.goto('/docs/components/message-list');
	const root = page
		.getByRole('button', { name: 'Send a reply' })
		.first()
		.locator('xpath=ancestor::div[contains(@class,"bg-surface")][1]/*[@data-message-list-root]');
	await expect(root).toHaveCSS('border-bottom-left-radius', '0px');
	await expect(root).not.toHaveCSS('border-top-left-radius', '0px');
	const bottom = root.locator('[data-scroll-edge="bottom"] [data-wash]');
	await expect(bottom).toHaveCSS('border-bottom-right-radius', '0px');
});

test('the question just asked rests below the top edge, not under it', async ({ page }) => {
	await page.goto('/docs/components/message-list');
	const card = page
		.getByRole('feed', { name: 'Assistant' })
		.locator('xpath=ancestor::*[@data-message-list-root]/..');
	const question = card.getByRole('article').filter({ hasText: 'And compared with' });
	await expect(async () => {
		await card.getByRole('button', { name: 'Ask again' }).click();
		await expect(question).toHaveCount(1, { timeout: 500 });
	}).toPass();
	const top = (await card.getByRole('feed').boundingBox())!.y;
	await expect
		.poll(async () => (await question.locator('[data-message-body]').boundingBox())!.y - top)
		.toBeGreaterThanOrEqual(44);
});

test('the composer floats over the list and the last message rests clear of it', async ({
	page
}) => {
	const { root, field } = await chat(page);
	const last = root.getByRole('article').last().locator('[data-message-body]');
	const clear = async () => {
		const [bubble, footer] = await Promise.all([
			last.boundingBox(),
			root.locator('[data-message-list-footer]').boundingBox()
		]);
		return footer!.y - (bubble!.y + bubble!.height);
	};
	const list = (await root.getByRole('feed').boundingBox())!;
	const footer = (await root.locator('[data-message-list-footer]').boundingBox())!;
	expect(list.y + list.height).toBeGreaterThan(footer.y + footer.height - 1);
	await expect.poll(clear).toBeGreaterThanOrEqual(0);
	// Three lines make the box taller, and the list makes room for them.
	const one = (await field.boundingBox())!.height;
	await field.fill('One\ntwo\nthree');
	expect((await field.boundingBox())!.height).toBeGreaterThan(one + 30);
	await expect.poll(clear).toBeGreaterThanOrEqual(0);
});
