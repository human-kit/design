import { expect, test } from '@playwright/test';

test('a set whose variant changes keeps its options and draws its chip', async ({ page }) => {
	await page.goto('/lab/variant-switch');
	await page.locator('div[data-hydrated]').waitFor();
	const change = page.getByRole('button', { name: 'Change variant' });
	const tabs = page.getByRole('tablist', { name: 'Range' });
	const group = page.locator('[aria-label="View"]');

	// To the segment, away and back: each time the chip is as wide as what is picked.
	for (let times = 0; times < 3; times++) {
		await change.click();
		if (times === 1) continue;
		for (const [set, chip] of [
			[tabs, '[data-tabs-indicator]'],
			[group, '[data-chip]']
		] as const) {
			const picked = (await set.locator('> [data-selected]').boundingBox())!;
			await expect
				.poll(async () => (await set.locator(chip).boundingBox())?.width)
				.toBeCloseTo(picked.width, 0);
		}
	}

	// The arrows still find every tab.
	await tabs.getByRole('tab', { name: 'Day' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(tabs.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'true');
});
