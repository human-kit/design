import { expect, test } from '@playwright/test';

// On a phone the panel was as wide as its two-month heading while the months stacked at the width
// of their days: room to the side, and the second month cut at the foot of the screen.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('the panel shows one month, whole and as wide as itself', async ({ page }) => {
	await page.goto('/docs/components/date-range-picker');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	await page.locator('article .doc-block button[aria-haspopup]').first().tap();
	const panel = page.getByRole('dialog').last();
	await expect(panel).not.toHaveAttribute('data-entering');
	await expect(panel.locator('table')).toHaveCount(1);
	const room = await panel.evaluate((node) => {
		const table = node.querySelector('table')!.getBoundingClientRect();
		const box = node.getBoundingClientRect();
		return {
			side: box.width - table.width,
			hidden: node.scrollHeight - node.clientHeight,
			below: box.bottom - window.innerHeight
		};
	});
	// The panel's own padding, 6px a side.
	expect(room.side).toBeLessThanOrEqual(14);
	expect(room.hidden).toBeLessThanOrEqual(1);
	expect(room.below).toBeLessThanOrEqual(0);
});
