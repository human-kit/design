import { expect, test, type Page } from '@playwright/test';

// A promise's toast changes in place from loading to done, in one motion, and a toast of one line
// has its words, its icon and its close button on one middle.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

/** How far the middle of each part stands from the card's, and the copies left behind. */
const read = (page: Page) =>
	page.locator('[data-toast-root]').evaluate((card) => {
		const middle = (node: Element) => {
			const box = node.getBoundingClientRect();
			return box.top + box.height / 2;
		};
		const parts = ['[data-toast-mark] svg', '[data-toast-content]', 'button'];
		return {
			type: card.getAttribute('data-type'),
			off: parts.map((part) => Math.abs(middle(card.querySelector(part)!) - middle(card))),
			marks: card.querySelectorAll('svg.lucide-loader-circle, [data-toast-mark] svg').length,
			copies: card.querySelectorAll('[aria-hidden="true"][inert]').length
		};
	});

async function send(page: Page) {
	await page.goto('/docs/components/toast', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'Send results' }).tap();
	await expect(page.locator('[data-toast-root][data-type="loading"]')).toBeVisible();
	// Past its way in, which scales it.
	await page.waitForTimeout(600);
}

for (const motion of ['no-preference', 'reduce'] as const) {
	test(`a promise toast changes in place (motion: ${motion})`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: motion });
		await send(page);
		for (const off of (await read(page)).off) expect(off).toBeLessThan(0.75);

		const card = page.locator('[data-toast-root]');
		await expect(card).toHaveAttribute('data-type', 'success', { timeout: 5000 });
		// The old copies leave, and one icon and one text are what is left.
		await expect.poll(async () => (await read(page)).copies).toBe(0);
		expect((await read(page)).marks).toBe(1);
		// With reduced motion nothing but the fade runs: the card has its size at once.
		await expect.poll(() => card.evaluate((node) => node.getAnimations().length)).toBe(0);
	});
}
