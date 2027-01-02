import { expect, test, type Locator } from '@playwright/test';

// The blur at the ends of each list: only while there is more past them.

const panes = (list: Locator) =>
	list.evaluate((node) =>
		['::before', '::after'].map((pseudo) => {
			const style = getComputedStyle(node, pseudo);
			return style.visibility === 'visible' && Number(style.opacity) > 0;
		})
	);

test('a list that holds its rows has no blur, and a long one loses it as a search empties it', async ({
	page
}) => {
	await page.goto('/docs/components/transfer-list');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const few = page.getByRole('listbox', { name: 'Available' });
	await few.scrollIntoViewIfNeeded();
	await expect(few).toHaveAttribute('data-fits');
	await expect.poll(() => panes(few)).toEqual([false, false]);
	const many = page.getByRole('listbox', { name: 'Samples' });
	await many.scrollIntoViewIfNeeded();
	await expect(many).not.toHaveAttribute('data-fits');
	await many.evaluate((node) => (node.scrollTop = 200));
	await expect.poll(() => panes(many)).toEqual([true, true]);
	await page.getByRole('searchbox', { name: 'Search Samples' }).fill('04999');
	await expect(many.getByRole('option')).toHaveCount(1);
	await expect(many).toHaveAttribute('data-fits');
	await expect.poll(() => panes(many)).toEqual([false, false]);
});
