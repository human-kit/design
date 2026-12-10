import { expect, test, type Locator, type Page } from '@playwright/test';

// The checkable rows of a menu: Menu.CheckboxItem, and Menu.RadioItem in a Menu.RadioGroup. They
// draw on the primitive's plain menu item and take its role over, thus the role, the state and the
// keyboard are checked in a page, not assumed.

async function load(page: Page) {
	await page.goto('/lab/menu');
	await page.locator('main[data-hydrated]').waitFor();
}

async function open(page: Page, name: string) {
	await page.getByRole('button', { name }).click();
	const menu = page.getByRole('menu', { name });
	await expect(menu).toBeVisible();
	// A click while it scales in can miss what it aims at.
	await expect(menu).not.toHaveAttribute('data-entering');
	return menu;
}

const state = (page: Page) => page.getByTestId('state');

/** The left edge of the text of a row, or of a group label. */
async function textLeft(row: Locator) {
	return row.evaluate((node) => {
		const label = node.querySelector(':scope > span:not([data-menu-indicator])') ?? node;
		const range = document.createRange();
		range.selectNodeContents(label);
		return range.getBoundingClientRect().left;
	});
}

test('radio rows are menuitemradio, checked by the group value', async ({ page }) => {
	await load(page);
	const menu = await open(page, 'Sort');
	const rows = menu.getByRole('menuitemradio');
	await expect(rows).toHaveCount(3);
	await expect(menu.getByRole('menuitem')).toHaveCount(0);
	await expect(menu.getByRole('menuitemradio', { name: 'Available first' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
	await expect(menu.getByRole('menuitemradio', { name: 'Age: youngest first' })).toHaveAttribute(
		'aria-checked',
		'false'
	);
	await expect(menu.getByRole('group', { name: 'Sort by' })).toBeVisible();
});

test('a radio row chosen by click checks it alone and closes the menu', async ({ page }) => {
	await load(page);
	const menu = await open(page, 'Sort');
	await menu.getByRole('menuitemradio', { name: 'Age: oldest first' }).click();
	await expect(menu).toBeHidden();
	await expect(state(page)).toContainText('sort=age-desc');

	const again = await open(page, 'Sort');
	await expect(again.getByRole('menuitemradio', { checked: true })).toHaveAccessibleName(
		'Age: oldest first'
	);
	await expect(again.getByRole('menuitemradio', { checked: true })).toHaveCount(1);
});

test('a radio row is chosen with Enter, and the typeahead still finds rows', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'Sort' }).focus();
	await page.keyboard.press('Enter');
	const menu = page.getByRole('menu', { name: 'Sort' });
	await expect(menu).toBeVisible();
	const first = menu.getByRole('menuitemradio', { name: 'Available first' });
	await expect(first).toBeFocused();
	// A typed letter jumps to the next row whose text starts with it; again, to the one after.
	await page.keyboard.press('a');
	await expect(menu.getByRole('menuitemradio', { name: 'Age: youngest first' })).toBeFocused();
	await page.keyboard.press('a');
	await expect(menu.getByRole('menuitemradio', { name: 'Age: oldest first' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(menu).toBeHidden();
	await expect(state(page)).toContainText('sort=age-desc');
	// Closing on a choice puts the focus back on the trigger.
	await expect(page.getByRole('button', { name: 'Sort' })).toBeFocused();
});

test('a radio group with closeOnSelect off stays open', async ({ page }) => {
	await load(page);
	const menu = await open(page, 'Language');
	await menu.getByRole('menuitemradio', { name: 'English' }).click();
	await expect(menu).toBeVisible();
	await expect(menu.getByRole('menuitemradio', { name: 'English' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
	await expect(menu.getByRole('menuitemradio', { name: 'Español' })).toHaveAttribute(
		'aria-checked',
		'false'
	);
	await expect(state(page)).toContainText('language=en');
});

test('a checkbox row is menuitemcheckbox and toggles by click without closing', async ({
	page
}) => {
	await load(page);
	const menu = await open(page, 'View');
	const photos = menu.getByRole('menuitemcheckbox', { name: 'Photos' });
	const notes = menu.getByRole('menuitemcheckbox', { name: 'Notes' });
	await expect(photos).toHaveAttribute('aria-checked', 'true');
	await expect(notes).toHaveAttribute('aria-checked', 'false');

	await notes.click();
	await expect(menu).toBeVisible();
	await expect(notes).toHaveAttribute('aria-checked', 'true');
	await photos.click();
	await expect(photos).toHaveAttribute('aria-checked', 'false');
	await expect(menu).toBeVisible();
	await expect(state(page)).toContainText('photos=false notes=true');
});

test('a checkbox row toggles with Space and Enter and keeps the menu open', async ({ page }) => {
	await load(page);
	await page.getByRole('button', { name: 'View' }).focus();
	await page.keyboard.press('ArrowDown');
	const menu = page.getByRole('menu', { name: 'View' });
	const photos = menu.getByRole('menuitemcheckbox', { name: 'Photos' });
	await expect(photos).toBeFocused();

	await page.keyboard.press('Space');
	await expect(photos).toHaveAttribute('aria-checked', 'false');
	await expect(menu).toBeVisible();
	await expect(photos).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(photos).toHaveAttribute('aria-checked', 'true');
	await expect(menu).toBeVisible();

	// A plain row in the same menu still closes it.
	await page.keyboard.press('End');
	await expect(menu.getByRole('menuitem', { name: 'Reset the view' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(menu).toBeHidden();
	await expect(state(page)).toContainText('photos=true notes=false reset=1');
});

test('checked, unchecked and plain rows start their text at one edge, the check at the far end', async ({
	page
}) => {
	await load(page);
	const right = (locator: Locator) =>
		locator.evaluate((node) => Math.round(node.getBoundingClientRect().right));

	// One row of three is on: every text, the group label's too, starts at the same edge.
	const sort = await open(page, 'Sort');
	const sortEdges = await Promise.all([
		textLeft(sort.getByText('Sort by')),
		...(await sort.getByRole('menuitemradio').all()).map(textLeft)
	]);
	expect(new Set(sortEdges.map(Math.round)).size).toBe(1);
	await page.keyboard.press('Escape');

	// A checked row, an unchecked one, their label and a plain row past the separator: one edge,
	// the same as a menu of plain rows only.
	const view = await open(page, 'View');
	const photos = view.getByRole('menuitemcheckbox', { name: 'Photos' });
	const notes = view.getByRole('menuitemcheckbox', { name: 'Notes' });
	const reset = view.getByRole('menuitem', { name: 'Reset the view' });
	await expect(photos).toHaveAttribute('aria-checked', 'true');
	await expect(notes).toHaveAttribute('aria-checked', 'false');
	const viewX = (await view.boundingBox())?.x ?? 0;
	const viewEdges = await Promise.all([view.getByText('Show'), photos, notes, reset].map(textLeft));
	expect(new Set(viewEdges.map((edge) => Math.round(edge - viewX))).size).toBe(1);

	// The check ends the row, at the row's own room, where a plain row's shortcut ends. Its slot
	// is kept while the row is off, so the shortcuts of the checkable rows line up.
	const check = photos.locator('[data-menu-indicator]');
	const shortcut = (row: Locator) => row.locator(':scope > span').nth(1);
	expect(await right(check)).toBe((await right(photos)) - 6);
	expect(await right(check)).toBe(await right(notes.locator('[data-menu-indicator]')));
	expect(await right(check)).toBe(await right(shortcut(reset)));
	expect(await right(shortcut(photos))).toBe(await right(shortcut(notes)));
	expect(await right(shortcut(photos))).toBeLessThan(await right(shortcut(reset)));
	const centre = async (locator: Locator) => {
		const box = await locator.boundingBox();
		return Math.round((box?.y ?? 0) + (box?.height ?? 0) / 2);
	};
	expect(await centre(check)).toBe(await centre(photos));
	await page.keyboard.press('Escape');

	const actions = await open(page, 'Actions');
	const actionsX = (await actions.boundingBox())?.x ?? 0;
	expect(
		Math.round((await textLeft(actions.getByRole('menuitem', { name: 'Edit' }))) - actionsX)
	).toBe(Math.round(viewEdges[0] - viewX));
});

test("one checked row does not push the panel's other rows inwards", async ({ page }) => {
	await load(page);
	// HILO's workspace switcher: a one-row choice with an icon, then plain rows with icons, past
	// separators and in another group.
	const menu = await open(page, 'Workspace');
	const x = (await menu.boundingBox())?.x ?? 0;
	const left = async (locator: Locator) =>
		Math.round((await locator.evaluate((node) => node.getBoundingClientRect().left)) - x);
	const iconLeft = (row: Locator) => left(row.locator(':scope > svg').first());

	// The chosen row's icon, every other row's icon and both labels start at one edge.
	const chosen = menu.getByRole('menuitemradio', { name: 'Acme' });
	const edge = await iconLeft(chosen);
	for (const name of [
		'Create workspace',
		'Invite people to Acme',
		'Create a channel',
		'Browse channels',
		'Administration'
	]) {
		expect(await iconLeft(menu.getByRole('menuitem', { name })), name).toBe(edge);
	}
	for (const label of ['Workspaces', 'Channels']) {
		expect(Math.round((await textLeft(menu.getByText(label, { exact: true }))) - x), label).toBe(
			edge
		);
	}
	// Its check comes last, after the shortcut.
	const check = await left(chosen.locator('[data-menu-indicator]'));
	expect(check).toBeGreaterThan(await left(chosen.getByText('Ctrl 1')));
});

test('a long label truncates beside the check', async ({ page }) => {
	await load(page);
	const menu = await open(page, 'Sort');
	// By place, not name: the test rewrites the label.
	const row = menu.getByRole('menuitemradio').first();
	const box = await row.boundingBox();
	expect(box?.height).toBe(24);
	const label = row.locator(':scope > span:not([data-menu-indicator])');
	await label.evaluate((node) => {
		node.textContent = 'A very long label that is much wider than the panel can ever hold';
	});
	const sizes = await label.evaluate((node) => ({
		scroll: node.scrollWidth,
		client: node.clientWidth,
		overflow: getComputedStyle(node).textOverflow
	}));
	expect(sizes.overflow).toBe('ellipsis');
	expect(sizes.scroll).toBeGreaterThan(sizes.client);
	// The panel holds at its cap instead of stretching to the long label.
	expect((await menu.boundingBox())?.width).toBeLessThanOrEqual(320);
	// Still one line, the indicator still at its place.
	expect((await row.boundingBox())?.height).toBe(24);
	const indicator = await row.locator('[data-menu-indicator]').boundingBox();
	expect(indicator?.width).toBe(14);
});

for (const path of ['/lab/menu', '/docs/components/menu']) {
	test(`${path} renders on the server, without JS, and hydrates without a mismatch`, async ({
		page,
		request,
		browser
	}) => {
		// The docs page is the heaviest the dev server compiles: a cold start can take a while.
		test.setTimeout(90_000);
		const html = await (await request.get(path)).text();
		expect(html).toContain('Sort');
		expect(html).toContain('View');

		const noJs = await browser.newContext({ javaScriptEnabled: false });
		const bare = await noJs.newPage();
		await bare.goto(path);
		await expect(bare.getByRole('button', { name: 'Sort' }).first()).toBeVisible();
		await expect(bare.getByRole('button', { name: 'View' }).first()).toBeVisible();
		await noJs.close();

		const warnings: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'warning' || message.type() === 'error') warnings.push(message.text());
		});
		await page.goto(path);
		if (path === '/lab/menu') await page.locator('main[data-hydrated]').waitFor();
		else await page.waitForLoadState('networkidle');
		expect(warnings.filter((text) => /hydrat|mismatch/i.test(text))).toEqual([]);
	});
}

test('the docs page lists the checkable parts and their demos work', async ({ page }) => {
	test.setTimeout(90_000);
	await page.goto('/docs/components/menu');
	await page.waitForLoadState('networkidle');
	for (const part of ['Menu.CheckboxItem', 'Menu.RadioGroup', 'Menu.RadioItem']) {
		await expect(page.getByText(part, { exact: true }).first()).toBeVisible();
	}
	await page.getByRole('button', { name: 'View' }).first().click();
	const notes = page.getByRole('menuitemcheckbox', { name: 'Notes' });
	await expect(notes).toHaveAttribute('aria-checked', 'false');
	await notes.click();
	await expect(notes).toHaveAttribute('aria-checked', 'true');
});

// The positioning writes the room to the viewport's edge as an inline max-width, which used to
// lift the panels' own caps: a long tooltip spread across the page.
test('a floating panel keeps its own cap against the inline size of the positioning', async ({
	page
}) => {
	await load(page);
	await page.getByRole('button', { name: 'Long tip' }).hover();
	const tip = page.getByRole('tooltip');
	await expect(tip).toBeVisible();
	const style = await tip.evaluate((node) => ({
		inline: (node as HTMLElement).style.maxWidth,
		width: node.getBoundingClientRect().width
	}));
	// The positioning still writes its inline size; the cap wins over it.
	expect(style.inline).not.toBe('');
	expect(style.width).toBeLessThanOrEqual(256);
});
