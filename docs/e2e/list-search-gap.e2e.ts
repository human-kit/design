import { expect, test, type Locator, type Page } from '@playwright/test';

// A list with a search at its head (Autocomplete, Transfer List): the first row sits 8px under the
// search, two panel insets, in whatever container holds it, and the search and the rows keep the
// same left and right edges. With the list's padding alone the rows began 4px under the search.

const GAP = 8;

/** The search row (the label around the input) and the first row of the list under it. */
async function measure(search: Locator, list: Locator) {
	await expect(list.getByRole('option').first()).toBeVisible();
	const field = await search.evaluate((input) => {
		const rect = input.parentElement!.getBoundingClientRect();
		return { left: rect.left, right: rect.right, bottom: rect.bottom };
	});
	const row = await list
		.getByRole('option')
		.first()
		.evaluate((node) => {
			const rect = node.getBoundingClientRect();
			return { left: rect.left, right: rect.right, top: rect.top };
		});
	return {
		gap: Math.round(row.top - field.bottom),
		left: Math.round(row.left - field.left),
		right: Math.round(row.right - field.right)
	};
}

async function expectGap(search: Locator, list: Locator) {
	const { gap, left, right } = await measure(search, list);
	expect(gap).toBe(GAP);
	expect(left).toBe(0);
	expect(right).toBe(0);
}

async function load(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main[data-hydrated]').waitFor();
}

for (const touch of [false, true]) {
	test.describe(touch ? 'under touch' : 'under a pointer', () => {
		test.use(
			touch ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } } : {}
		);

		test('an autocomplete on a card', async ({ page }) => {
			await load(page, '/lab/lists');
			const card = page.getByTestId('card-autocomplete');
			await expectGap(
				card.getByRole('searchbox', { name: 'Card search' }),
				card.getByRole('listbox', { name: 'Card search results' })
			);
		});

		for (const name of ['Padded', 'Flush']) {
			test(`an autocomplete in a ${name.toLowerCase()} popover`, async ({ page }) => {
				await load(page, '/lab/lists');
				await page.getByRole('button', { name: `${name} popover` }).click();
				const panel = page.getByRole('dialog', { name: `${name} popover` });
				await expect(panel).toBeVisible();
				await expect(panel).not.toHaveAttribute('data-entering');
				// On a phone the panel is a sheet, which slides up: measure it at rest.
				// Only the motions on the clock end: a list's edge fade is an animation on its scroll,
				// which reads as running for as long as it stands.
				await expect
					.poll(() =>
						panel.evaluate(
							(node) =>
								node
									.getAnimations({ subtree: true })
									.filter((a) => a.playState === 'running' && a.timeline === document.timeline)
									.length
						)
					)
					.toBe(0);
				await expectGap(
					panel.getByRole('searchbox', { name: `${name} search` }),
					panel.getByRole('listbox', { name: `${name} search results` })
				);
			});
		}

		test('an autocomplete in a flush menu panel', async ({ page }) => {
			await load(page, '/lab/menu');
			await page.getByRole('button', { name: 'Account' }).click();
			const account = page.getByRole('menu', { name: 'Account' });
			await expect(account).not.toHaveAttribute('data-entering');
			await account.getByRole('menuitem', { name: 'Switch bank' }).click();
			const submenu = page.getByRole('menu', { name: 'Switch bank' });
			await expect(submenu).toBeVisible();
			await expect(submenu).not.toHaveAttribute('data-entering');
			await expectGap(
				submenu.getByRole('searchbox', { name: 'Search banks' }),
				submenu.getByRole('listbox', { name: 'Banks' })
			);
		});

		test('both lists of a transfer list', async ({ page }) => {
			await load(page, '/lab/lists');
			const transfer = page.getByTestId('transfer-list');
			const searches = transfer.getByRole('searchbox');
			const lists = transfer.getByRole('listbox');
			await expect(searches).toHaveCount(2);
			for (const index of [0, 1]) {
				await expectGap(searches.nth(index), lists.nth(index));
			}
		});
	});
}
