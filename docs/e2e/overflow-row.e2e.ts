import { expect, test, type Page } from '@playwright/test';

// The "+3" chip of an overflow row opens what it hides: a tap, a click and a key alike.

async function load(page: Page) {
	test.setTimeout(90_000);
	await page.goto('/docs/components/overflow-row', { waitUntil: 'networkidle' });
	const chip = page
		.getByRole('button', { name: /^\d+ more: / })
		.filter({ visible: true })
		.first();
	await chip.scrollIntoViewIfNeeded();
	return chip;
}

/** The names the chip says it hides. */
const namesOf = async (chip: ReturnType<Page['getByRole']>) =>
	(await chip.getAttribute('aria-label'))!.split(': ')[1].split(', ');

test('opens the hidden items by the keyboard, and gives the focus back', async ({ page }) => {
	const chip = await load(page);
	const names = await namesOf(chip);
	await chip.focus();
	await page.keyboard.press('Enter');
	const panel = page.getByRole('dialog', { name: `${names.length} more`, exact: true });
	for (const name of names) await expect(panel.getByText(name, { exact: true })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(chip).toBeFocused();
});

test.describe('under a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

	test('opens the hidden items with a tap, beside the chip', async ({ page }) => {
		const chip = await load(page);
		const names = await namesOf(chip);
		await chip.tap();
		const panel = page.getByRole('dialog', { name: `${names.length} more`, exact: true });
		for (const name of names) await expect(panel.getByText(name, { exact: true })).toBeVisible();
		// A few chips need no sheet.
		expect((await panel.boundingBox())!.width).toBeLessThan(300);

		await page.touchscreen.tap(5, 5);
		await expect(panel).toBeHidden();
	});
});
