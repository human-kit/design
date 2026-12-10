import { expect, test, type Locator, type Page } from '@playwright/test';

// The touch density: on a device whose primary pointer is coarse the kit's heights grow for a
// finger, fields take 16px type and small controls a 44px hit area. Under a mouse every height
// stays the compact one. `data-density` forces either. The lab page lays out one demo per family.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page) {
	await page.goto('/lab/touch');
	await page.locator('main[data-hydrated]').waitFor();
}

const family = (page: Page, name: string) => page.locator(`[data-family="${name}"]`);

async function box(locator: Locator) {
	const rect = await locator.evaluate((node) => {
		const { width, height } = node.getBoundingClientRect();
		return { width, height };
	});
	return { width: Math.round(rect.width * 10) / 10, height: Math.round(rect.height * 10) / 10 };
}

const height = async (locator: Locator) => (await box(locator)).height;
const fontSize = (locator: Locator) => locator.evaluate((node) => getComputedStyle(node).fontSize);

/** The height of each family's part, read off the lab page. */
async function heights(page: Page) {
	const fields = family(page, 'fields');
	const lists = family(page, 'lists');
	const table = family(page, 'table');
	return {
		inputSm: await height(page.getByRole('textbox', { name: 'Name' })),
		input: await height(page.getByRole('textbox', { name: 'Email' })),
		inputLg: await height(page.getByRole('textbox', { name: 'Phone' })),
		numberField: await height(fields.getByRole('group').first()),
		search: await height(fields.getByRole('searchbox')),
		buttonSm: await height(page.getByRole('button', { name: 'Small', exact: true })),
		button: await height(page.getByRole('button', { name: 'Default', exact: true })),
		buttonLg: await height(page.getByRole('button', { name: 'Large', exact: true })),
		tab: await height(family(page, 'tabs').getByRole('tab', { name: 'Summary' })),
		segment: await height(family(page, 'tabs').getByRole('tab', { name: 'List' })),
		option: await height(lists.getByRole('option', { name: 'Cali' })),
		treeItem: await height(lists.getByRole('treeitem', { name: 'Consent form' })),
		day: await height(family(page, 'calendar').getByRole('button', { name: /20/ }).first()),
		accordion: await height(family(page, 'accordion').getByRole('button', { name: 'Retrieval' })),
		navItem: await height(family(page, 'navigation').getByRole('link', { name: 'Patients' })),
		page: await height(family(page, 'navigation').getByRole('button', { name: /5/ })),
		selectableRow: await height(table.getByRole('row').nth(2).locator('td').first()),
		plainRow: await height(
			table
				.getByRole('row', { name: /Dr\. Ruiz/ })
				.first()
				.locator('td')
				.first()
		)
	};
}

const compact = {
	inputSm: 24,
	input: 26,
	inputLg: 30,
	numberField: 26,
	search: 26,
	buttonSm: 24,
	button: 26,
	buttonLg: 30,
	tab: 36,
	segment: 22,
	option: 24,
	treeItem: 24,
	day: 28,
	accordion: 32,
	navItem: 26,
	page: 26,
	selectableRow: 32,
	plainRow: 32
};

const touch = {
	inputSm: 36,
	input: 40,
	inputLg: 44,
	numberField: 40,
	search: 40,
	buttonSm: 36,
	button: 40,
	buttonLg: 44,
	tab: 44,
	segment: 36,
	option: 44,
	treeItem: 44,
	day: 40,
	accordion: 48,
	navItem: 44,
	page: 40,
	selectableRow: 44,
	plainRow: 32
};

/** The element a tap at a point lands on, as `elementFromPoint` finds it. */
function hits(locator: Locator, dx: number, dy: number) {
	return locator.evaluate(
		(node, [dx, dy]) => {
			node.scrollIntoView({ block: 'center' });
			const rect = node.getBoundingClientRect();
			const x = rect.left + rect.width / 2 + dx;
			const y = rect.top + rect.height / 2 + dy;
			const found = document.elementFromPoint(x, y);
			return found !== null && (node === found || node.contains(found));
		},
		[dx, dy]
	);
}

/** Per stack of labelled choices, the room between the text of one row and the label of the next. */
function choiceRhythm(page: Page) {
	return family(page, 'choices').evaluate((section) => {
		const stacks = new Map<Element, Element[]>();
		for (const row of section.querySelectorAll('[data-choice-row]')) {
			const stack = row.parentElement!;
			stacks.set(stack, [...(stacks.get(stack) ?? []), row]);
		}
		return [...stacks.values()].map((rows) =>
			rows.slice(1).map((row, i) => {
				const above = rows[i].querySelector('label')!.parentElement!.getBoundingClientRect();
				const label = row.querySelector('label')!.getBoundingClientRect();
				return Math.round(label.top - above.bottom);
			})
		);
	});
}

test.describe('under a mouse', () => {
	test('every family keeps its compact height', async ({ page }) => {
		await load(page);
		expect(await heights(page)).toEqual(compact);
	});

	test('fields keep their compact type', async ({ page }) => {
		await load(page);
		await expect.poll(() => fontSize(page.getByRole('textbox', { name: 'Email' }))).toBe('13px');
		await expect.poll(() => fontSize(page.getByRole('textbox', { name: 'Name' }))).toBe('12px');
	});

	test('a stack of labelled rows keeps its own gap', async ({ page }) => {
		await load(page);
		expect(await choiceRhythm(page)).toEqual([[12], [10, 10], [12]]);
	});

	test('small controls keep their own hit area', async ({ page }) => {
		await load(page);
		// The switch has none past its box; the checkbox keeps its 24px band.
		const toggle = family(page, 'choices').getByRole('switch').first();
		const { width } = await box(toggle);
		expect(await hits(toggle, -width / 2 - 1, 0)).toBe(false);
		const check = family(page, 'table').getByRole('checkbox').nth(1);
		expect(await hits(check, 0, 11)).toBe(true);
		expect(await hits(check, 0, 13)).toBe(false);
	});

	test('data-density="touch" forces the touch sizes', async ({ page }) => {
		await load(page);
		await page.evaluate(() => (document.documentElement.dataset.density = 'touch'));
		expect(await heights(page)).toEqual(touch);
		await expect.poll(() => fontSize(page.getByRole('textbox', { name: 'Email' }))).toBe('16px');
	});

	test('a row under the pointer greys', async ({ page }) => {
		await load(page);
		const trigger = family(page, 'accordion').getByRole('button', { name: 'Retrieval' });
		await trigger.hover();
		await expect(trigger).toHaveAttribute('data-hovered');
		await expect
			.poll(() => trigger.evaluate((node) => getComputedStyle(node).backgroundColor))
			.not.toBe('rgba(0, 0, 0, 0)');
	});
});

test.describe('on a touch device', () => {
	test.use(phone);

	test('the page sees a coarse pointer that cannot hover', async ({ page }) => {
		await load(page);
		expect(
			await page.evaluate(() => ({
				coarse: matchMedia('(pointer: coarse)').matches,
				hover: matchMedia('(hover: hover)').matches
			}))
		).toEqual({ coarse: true, hover: false });
	});

	test('every family grows to its touch height', async ({ page }) => {
		await load(page);
		expect(await heights(page)).toEqual(touch);
	});

	test('fields set 16px type, so iOS does not zoom into them', async ({ page }) => {
		await load(page);
		const fields = family(page, 'fields');
		for (const field of [
			page.getByRole('textbox', { name: 'Name' }),
			page.getByRole('textbox', { name: 'Email' }),
			page.getByRole('textbox', { name: 'Phone' }),
			fields.getByRole('textbox', { name: 'Notes' }),
			fields.getByRole('searchbox'),
			fields.getByRole('combobox'),
			fields.getByRole('group').first().locator('input')
		]) {
			await expect.poll(() => fontSize(field), { message: String(field) }).toBe('16px');
		}
	});

	test('a pin cell is 44px with 20px digits', async ({ page }) => {
		await load(page);
		const cell = family(page, 'fields').getByRole('textbox', { name: /character 1|digit 1|1 of/i });
		await expect.poll(() => height(cell.first())).toBe(44);
		await expect.poll(() => fontSize(cell.first())).toBe('20px');
	});

	test('the steppers of a number field sit 2px inside it, apart from each other', async ({
		page
	}) => {
		await load(page);
		const group = family(page, 'fields').getByRole('group').first();
		const [minus, plus] = [group.getByRole('button').first(), group.getByRole('button').last()];
		expect(await box(minus)).toEqual({ width: 36, height: 36 });
		const gap = await group.evaluate((node) => {
			const [a, b] = node.querySelectorAll('button');
			return b.getBoundingClientRect().left - a.getBoundingClientRect().right;
		});
		expect(gap).toBe(4);
		await expect(plus).toBeVisible();
	});

	test('a switch, a slider thumb and a table checkbox take a 44px hit area', async ({ page }) => {
		await load(page);
		// A switch is 36px wide: its target reaches 4px past each side, not 6.
		const toggle = family(page, 'choices').getByRole('switch').first();
		const { width } = await box(toggle);
		expect(await hits(toggle, -width / 2 - 3, 0)).toBe(true);
		expect(await hits(toggle, -width / 2 - 5, 0)).toBe(false);

		// The thumb is 24px and its target 44: 21px off its centre still lands on it.
		const thumb = family(page, 'ranges').getByRole('slider').first().locator('..');
		expect(await box(thumb)).toEqual({ width: 24, height: 24 });
		expect(await hits(thumb, 21, 0)).toBe(true);
		expect(await hits(thumb, 23, 0)).toBe(false);

		// The box of a row is 16px; the row is 44 and the target fills it.
		const check = family(page, 'table').getByRole('checkbox').nth(1);
		expect(await hits(check, 0, 21)).toBe(true);
	});

	test('each star of a rating is a 44px target of its own', async ({ page }) => {
		await load(page);
		const stars = family(page, 'ranges').getByRole('radio');
		expect(await box(stars.first())).toEqual({ width: 44, height: 44 });
		const [a, b] = await Promise.all([
			stars.nth(0).evaluate((node) => node.getBoundingClientRect().right),
			stars.nth(1).evaluate((node) => node.getBoundingClientRect().left)
		]);
		expect(b).toBeGreaterThanOrEqual(a);
	});

	test('a stack of labelled rows keeps one rhythm, its own gap or not', async ({ page }) => {
		await load(page);
		// From the text of one row to the label of the next, in the demos' `gap-3` stacks and in a
		// radio group, a description or none.
		expect(await choiceRhythm(page)).toEqual([[25], [25, 25], [25]]);
	});

	test('a tap anywhere on a labelled row toggles it', async ({ page }) => {
		await load(page);
		const row = family(page, 'choices').getByRole('checkbox', { name: 'Charge the consultation' });
		await expect(row).toHaveAttribute('aria-checked', 'false');
		// The description, under the label: Playwright sees the label's box over it, as it is meant to
		// be, thus the tap goes to the point itself.
		const description = family(page, 'choices').getByText('It is added to the next invoice');
		await description.scrollIntoViewIfNeeded();
		const spot = (await description.boundingBox())!;
		await page.touchscreen.tap(spot.x + spot.width / 2, spot.y + spot.height / 2);
		await expect(row).toHaveAttribute('aria-checked', 'true');
		const label = family(page, 'choices').getByText('Send a copy to the patient');
		expect(await height(label.locator('xpath=ancestor::div[contains(@class,"gap-2")][1]'))).toBe(
			44
		);
	});

	test('the open lists and wheels have 44px rows', async ({ page }) => {
		await load(page);
		await page.getByRole('button', { name: 'Appointment actions' }).tap();
		const menu = page.getByRole('menu');
		await expect(menu).toBeVisible();
		await expect.poll(() => height(menu.getByRole('menuitem').first())).toBe(44);
		await page.keyboard.press('Escape');

		const wheel = family(page, 'clock').locator('[data-wheel-item][data-selected]').first();
		await expect.poll(() => height(wheel)).toBe(44);
	});

	test('a row does not grey on a tap', async ({ page }) => {
		await load(page);
		const trigger = family(page, 'accordion').getByRole('button', { name: 'Retrieval' });
		await trigger.evaluate((node) => node.setAttribute('data-hovered', ''));
		await expect
			.poll(() => trigger.evaluate((node) => getComputedStyle(node).backgroundColor))
			.toBe('rgba(0, 0, 0, 0)');
	});

	test('data-density="compact" forces the compact sizes, for the page or a part of it', async ({
		page
	}) => {
		await load(page);
		await page.evaluate(() => {
			document.querySelector('[data-family="fields"]')!.setAttribute('data-density', 'compact');
		});
		await expect.poll(() => height(page.getByRole('textbox', { name: 'Email' }))).toBe(26);
		await expect.poll(() => fontSize(page.getByRole('textbox', { name: 'Email' }))).toBe('13px');
		// Outside the compact part, the touch sizes stay.
		expect(await height(family(page, 'lists').getByRole('option', { name: 'Cali' }))).toBe(44);

		await page.evaluate(() => (document.documentElement.dataset.density = 'compact'));
		expect(await heights(page)).toEqual(compact);
	});

	test('the page hydrates without a mismatch', async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (/hydrat|mismatch/i.test(message.text())) problems.push(message.text());
		});
		page.on('pageerror', (error) => problems.push(error.message));
		await load(page);
		expect(problems).toEqual([]);
	});
});
