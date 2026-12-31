import { expect, test, type Locator } from '@playwright/test';

// A contrast theme: what is on or picked has to differ from what is not, and the focus from both.
// The browser paints it only when started so; the emulated media query alone repaints nothing.

test.use({
	launchOptions: { args: ['--force-high-contrast'] },
	contextOptions: { forcedColors: 'active' }
});

const paint = (locator: Locator) =>
	locator.evaluate((node) => {
		const { backgroundColor, outlineColor, outlineStyle } = getComputedStyle(node);
		return { fill: backgroundColor, ring: `${outlineStyle} ${outlineColor}` };
	});

test('a switch that is on differs from one that is off', async ({ page }) => {
	await page.goto('/lab/small-screens');
	await page.locator('main[data-hydrated]').waitFor();
	const switches = page.getByTestId('switches').getByRole('switch');
	expect((await paint(switches.nth(1))).fill).not.toBe((await paint(switches.nth(0))).fill);
});

test('the focus shows on the part that holds it', async ({ page }) => {
	await page.goto('/lab/small-screens');
	await page.locator('main[data-hydrated]').waitFor();
	const trigger = page.getByRole('button', { name: 'Nueva paciente' });
	const rest = await paint(trigger);
	await trigger.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();
	expect((await paint(trigger)).ring).not.toBe(rest.ring);
});

test('the chosen day differs from the others', async ({ page }) => {
	await page.goto('/lab/small-screens');
	await page.locator('main[data-hydrated]').waitFor();
	await page.getByTestId('date').getByRole('button').click();
	const chosen = page.locator('[role=gridcell][aria-selected=true] > [role=button]');
	const other = page.locator('[role=gridcell][aria-selected=false] > [role=button]').nth(2);
	expect((await paint(chosen)).fill).not.toBe((await paint(other)).fill);
});
