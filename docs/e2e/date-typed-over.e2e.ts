import { expect, test, type Page } from '@playwright/test';

/** The es-AR field of the page's locale demo, day first, already holding a date. */
async function field(page: Page) {
	await page.goto('/docs/components/date-picker', { waitUntil: 'networkidle' });
	const group = page.getByRole('group', { name: 'Día de la cita' }).first();
	await group.scrollIntoViewIfNeeded();
	return group;
}

/** Each segment's text, which is what the reader sees. */
const shown = (group: ReturnType<Page['getByRole']>) =>
	group.getByRole('spinbutton').allTextContents();

async function type(page: Page, group: ReturnType<Page['getByRole']>, digits: string) {
	await group.getByRole('spinbutton').first().click();
	await page.keyboard.type(digits, { delay: 30 });
}

test('a date typed over another one is the date that was typed', async ({ page }) => {
	const group = await field(page);
	await type(page, group, '15112026');
	await expect.poll(() => shown(group)).toEqual(['15', '11', '2026']);
	await type(page, group, '31122026');
	// The value may pass through null while typing: only where it ends matters.
	await expect.poll(() => shown(group)).toEqual(['31', '12', '2026']);
	await expect(group).not.toHaveAttribute('data-invalid', 'true');
});

test('a day the month lacks stays as typed and is not a value', async ({ page }) => {
	const group = await field(page);
	await type(page, group, '31112026');
	await expect.poll(() => shown(group)).toEqual(['31', '11', '2026']);
	await expect(group).toHaveAttribute('data-invalid', 'true');
});
