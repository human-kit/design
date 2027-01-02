import { expect, test, type Page } from '@playwright/test';

// The command palette: what it lists before and after a search, and its sheet on a phone.

async function open(page: Page) {
	test.setTimeout(90_000);
	await page.goto('/docs/components/command-palette');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const button = page.getByRole('button', { name: 'Open the palette' });
	await button.scrollIntoViewIfNeeded();
	await button.click();
	const panel = page.getByRole('dialog', { name: 'Command palette' });
	await expect(panel.getByRole('combobox')).toBeFocused();
	return { button, panel };
}

test('lists the suggested commands first, once, under their groups', async ({ page }) => {
	const { panel } = await open(page);
	const suggested = panel.getByRole('group', { name: 'Suggestions' });
	await expect(suggested.getByRole('option')).toHaveCount(2);
	await expect(panel.getByRole('option', { name: 'New appointment' })).toHaveCount(1);
	await expect(panel.getByRole('group', { name: 'Go to' })).toBeVisible();

	// A search puts each command back in its own group.
	await panel.getByRole('combobox').fill('appoint');
	await expect(suggested).toHaveCount(0);
	await expect(panel.getByRole('group', { name: 'Actions' }).getByRole('option')).toHaveCount(1);

	await panel.getByRole('combobox').fill('nothing like this');
	await expect(panel.getByText('Nothing matches')).toBeVisible();
	await expect(panel.getByRole('listbox')).toBeHidden();
});

test('runs the command picked with the keys and gives the focus back', async ({ page }) => {
	const { button } = await open(page);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.getByText('Ran: Calendar')).toBeVisible();
	await expect(button).toBeFocused();

	// The next opening starts clean.
	await button.click();
	await expect(page.getByRole('combobox')).toHaveValue('');
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	test('is a sheet with a way out, rows for a finger and no keys', async ({ page }) => {
		const { panel } = await open(page);
		await expect(panel).toHaveAttribute('data-presentation', 'sheet');
		const row = panel.getByRole('option').first();
		expect(await row.evaluate((node: HTMLElement) => node.offsetHeight)).toBe(44);
		await expect(panel.locator('kbd').first()).toBeHidden();
		await expect(panel.locator('[data-drawer-corner]')).toBeHidden();
		await panel.getByRole('button', { name: 'Cancel' }).click();
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});

	test('runs a tapped command and closes', async ({ page }) => {
		const { panel } = await open(page);
		await panel.getByRole('option', { name: 'Find a patient' }).tap();
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(page.getByText('Ran: Patients')).toBeVisible();
	});
});

test('blurs the ends of its list only while there is more past them', async ({ page }) => {
	// Short enough that the commands do not fit.
	await page.setViewportSize({ width: 1000, height: 420 });
	const { panel } = await open(page);
	const list = panel.locator('.scroll-blur-y');
	const panes = () =>
		list.evaluate((node) =>
			['::before', '::after'].map((pane) => {
				const style = getComputedStyle(node, pane);
				return style.visibility === 'visible' && Number(style.opacity) > 0;
			})
		);
	await expect.poll(panes).toEqual([false, true]);
	await list.evaluate((node) => (node.scrollTop = 60));
	await expect.poll(panes).toEqual([true, true]);
	await panel.getByRole('combobox').fill('appoint');
	await expect.poll(panes).toEqual([false, false]);
	await panel.getByRole('combobox').fill('');
	await expect.poll(async () => (await panes())[1]).toBe(true);
});

test('on glass a list filtered until it fits keeps no fade', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('theme-flags', '{"material":"glass"}'));
	await page.setViewportSize({ width: 1000, height: 420 });
	const { panel } = await open(page);
	const list = panel.getByRole('listbox');
	const fades = () =>
		list.evaluate((node) =>
			['--scroll-fade-start', '--scroll-fade-end'].map(
				(name) => getComputedStyle(node).getPropertyValue(name) !== '0px'
			)
		);
	await list.evaluate((node) => (node.scrollTop = 60));
	await expect.poll(fades).toEqual([true, true]);
	await panel.getByRole('combobox').fill('appoint');
	await expect(list).toHaveAttribute('data-fits');
	await expect.poll(fades).toEqual([false, false]);
});
