import { expect, test, type Page } from '@playwright/test';

// A playground's props on a phone: a settings list under the preview, a row per prop, instead of
// the dock of captions and small buttons that a wide screen gets. A pick opens as a sheet, a flag
// is a switch, and either changes the preview and the code as the dock does.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 900 } };

async function open(page: Page, path: string) {
	await page.goto(path);
	await page.locator('main').first().waitFor();
	await page.waitForLoadState('networkidle');
	const block = page.locator('.doc-block').first();
	await block.scrollIntoViewIfNeeded();
	return block;
}

/** The code the playground prints, read from its panel once it is open. */
async function code(page: Page, block: ReturnType<Page['locator']>) {
	const toggle = block.getByRole('button', { name: 'Code', exact: true });
	if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
	return block.getByRole('region', { name: 'Code' });
}

/**
 * The vertical centres of each row of a settings list: its label's text, and at the row's end
 * either a value's text (an inline select, a read value) or a switch. Text is compared by the
 * box of its line of type; a switch, which has no text, by its middle against the label's middle
 * between its cap height and its x-height, where the eye puts the centre of a word.
 */
function rowCentres(list: ReturnType<Page['locator']>) {
	return list.evaluate((root) => {
		const textMid = (element: Element) => {
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
				acceptNode: (node) =>
					node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
			});
			const node = walker.nextNode();
			if (!node) return null;
			const range = document.createRange();
			range.selectNodeContents(node);
			const { top, bottom } = range.getBoundingClientRect();
			return (top + bottom) / 2;
		};
		return [...root.querySelectorAll('[data-settings-row]')].map((row) => {
			const label = row.querySelector('label')!;
			const end = row.lastElementChild!;
			const control = end.querySelector('[role="switch"]');
			const track = control?.nextElementSibling ?? control;
			// The label's baseline, read off an empty box sat on it, and its type's heights.
			const marker = document.createElement('span');
			marker.style.cssText = 'display:inline-block;width:0;height:0';
			label.append(marker);
			const baseline = marker.getBoundingClientRect().top;
			marker.remove();
			const style = getComputedStyle(label);
			const context = document.createElement('canvas').getContext('2d')!;
			context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			const cap = context.measureText('H').actualBoundingBoxAscent;
			const x = context.measureText('x').actualBoundingBoxAscent;
			const box = track?.getBoundingClientRect();
			return {
				label: label.textContent!.trim(),
				labelText: textMid(label),
				labelOptical: baseline - (cap + x) / 4,
				valueText: control ? null : textMid(end),
				switchMiddle: box ? (box.top + box.bottom) / 2 : null
			};
		});
	});
}

/** Every row's value sits on its label's line, and every switch on its label's middle. */
async function expectAligned(list: ReturnType<Page['locator']>) {
	const rows = await rowCentres(list);
	expect(rows.length).toBeGreaterThan(0);
	for (const row of rows) {
		// Text on the same line of type has the same centre: closer than the half pixel allowed, which
		// let a phone's quarter pixel through.
		if (row.valueText !== null)
			expect(Math.abs(row.valueText - row.labelText!), `${row.label}: value`).toBeLessThanOrEqual(
				0.1
			);
		if (row.switchMiddle !== null)
			expect(
				Math.abs(row.switchMiddle - row.labelOptical),
				`${row.label}: switch`
			).toBeLessThanOrEqual(0.5);
	}
}

test.describe('on a phone', () => {
	test.use(phone);

	test('the props are the rows of a settings list, each 40 tall', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const list = block.locator('[data-settings-list]');
		await expect(list).toBeVisible();
		await expect(list).toHaveAttribute('data-variant', 'outline');
		// The dock is not drawn at this width.
		await expect(block.locator('[data-dock-col]').first()).toBeHidden();

		const rows = list.locator('[data-settings-row]');
		await expect(rows.locator('label')).toHaveText([
			'Variant',
			'Size',
			'Look',
			'Presentation',
			'Native',
			'Invalid',
			'Disabled'
		]);
		for (const row of await rows.all()) {
			// The row itself, less the hairline over it (half a pixel, drawn as one at 1x).
			const height = await row.evaluate(
				(node) =>
					node.getBoundingClientRect().height - parseFloat(getComputedStyle(node).borderTopWidth)
			);
			expect(height).toBe(40);
		}
		await expect(list.getByRole('combobox', { name: 'Variant' })).toHaveText(/Filled/);
		await expect(list.getByRole('switch', { name: 'Disabled' })).not.toBeChecked();
	});

	test('each value and switch sits on the line of its label', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		await expectAligned(block.locator('[data-settings-list]'));
	});

	test('a pick made in its sheet changes the preview and the code', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const preview = block.getByRole('combobox', { name: 'Currency' });
		const before = await preview.getAttribute('class');

		await block.locator('[data-settings-list]').getByRole('combobox', { name: 'Variant' }).tap();
		const sheet = page.locator('[data-select-sheet]');
		await expect(sheet).toBeVisible();
		await sheet.getByRole('option', { name: 'Outline' }).tap();
		await expect(sheet).toBeHidden();

		await expect(
			block.locator('[data-settings-list]').getByRole('combobox', { name: 'Variant' })
		).toHaveText(/Outline/);
		await expect(preview).not.toHaveAttribute('class', before ?? '');
		await expect(await code(page, block)).toContainText('<Select.Trigger variant="outline" />');
	});

	test('a flag set with its switch changes the preview and the code', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		const flag = block.locator('[data-settings-list]').getByRole('switch', { name: 'Disabled' });
		await flag.tap();
		await expect(flag).toBeChecked();
		await expect(block.getByRole('combobox', { name: 'Currency' })).toBeDisabled();
		await expect(await code(page, block)).toContainText(
			'<Select.Root bind:value items={currencies} disabled>'
		);
	});

	test('a text prop is a field in its row', async ({ page }) => {
		const block = await open(page, '/docs/components/button');
		const field = block.locator('[data-settings-list]').getByRole('textbox', { name: 'Label' });
		await field.fill('Guardar turno');
		await expect(block.getByRole('button', { name: 'Guardar turno' })).toBeVisible();
		await expect(await code(page, block)).toContainText('Guardar turno');
	});
});

test.describe('on a wide screen', () => {
	test.use(desktop);

	test('a settings list keeps each value and switch on the line of its label', async ({ page }) => {
		// The component's own preview, under a mouse: the compact type.
		const block = await open(page, '/docs/components/settings-list');
		await expectAligned(block.locator('[data-settings-list]').first());
	});

	test('the props stay in the dock, and no settings list is drawn', async ({ page }) => {
		const block = await open(page, '/docs/components/select');
		await expect(block.locator('[data-settings-list]')).toBeHidden();
		const columns = block.locator('[data-dock-col]');
		await expect(columns).toHaveCount(6);
		for (const column of await columns.all()) await expect(column).toBeVisible();
		const dock = columns.first().locator('..');
		await expect(dock).toHaveCSS('display', 'flex');
		await expect(block.getByRole('combobox', { name: 'Variant' })).toBeVisible();
		await expect(block.getByRole('group', { name: 'State' })).toBeVisible();
	});
});

test.describe('a long value in a row', () => {
	test.use(phone);

	test('is cut short beside the label, never over it', async ({ page }) => {
		const block = await open(page, '/docs/components/mention');
		const row = block.locator('[data-settings-row]').filter({ hasText: 'Suggests' });
		const boxes = await row.evaluate((element) => {
			const value = element.querySelector('[data-settings-row] button span') as HTMLElement;
			value.textContent = 'People, tags, commands and everything else there is to mention';
			const words = document.createRange();
			words.selectNodeContents(element.querySelector('label')!);
			const trigger = value.closest('button')!.getBoundingClientRect();
			return {
				labelEnd: words.getBoundingClientRect().right,
				valueStart: trigger.left,
				valueEnd: trigger.right,
				rowEnd: element.getBoundingClientRect().right,
				cut: value.scrollWidth > value.clientWidth
			};
		});
		expect(boxes.valueStart).toBeGreaterThan(boxes.labelEnd);
		expect(boxes.valueEnd).toBeLessThan(boxes.rowEnd);
		expect(boxes.cut).toBe(true);
	});
});

test.describe('the kinds of mention', () => {
	test.use(phone);

	test('each shows its own text, with no markup in sight', async ({ page }) => {
		const block = await open(page, '/docs/components/mention');
		const field = block.getByRole('textbox', { name: 'Comment' });
		const pick = block.locator('[data-settings-row]').filter({ hasText: 'Suggests' });
		const kinds = { People: '@Lucía Fernández', Tags: '#release', Commands: '/assign' };
		for (const [kind, token] of Object.entries(kinds)) {
			await pick.locator('button').first().click();
			await page.getByRole('option', { name: kind, exact: true }).click();
			await expect(field).toHaveValue(new RegExp(token));
			await expect(field).not.toHaveValue(/[[\]]/);
		}
	});
});

test.describe('the sizes of a field', () => {
	test.use(phone);

	// The type is 16px at every size, so the box alone tells them apart.
	for (const part of ['input', 'textarea', 'mention', 'pin-input'])
		test(`${part}: each step is at least 4px taller, small 8px under the default`, async ({
			page
		}) => {
			const block = await open(page, `/docs/components/${part}`);
			const field = block.getByRole('textbox').first();
			const pick = block
				.locator('[data-settings-row]')
				.filter({ has: page.locator('label', { hasText: /^Size$/ }) });
			const heights: number[] = [];
			for (const size of ['Small', 'Default', 'Large']) {
				await pick.locator('button').first().click();
				await page.getByRole('option', { name: size, exact: true }).click();
				await expect(pick.locator('button').first()).toHaveText(size);
				await page.waitForTimeout(600);
				heights.push(
					await field.evaluate((element) => {
						const box = part(element);
						return box.getBoundingClientRect().height;
						function part(node: Element) {
							return node.closest('[data-pin-input-cell]') ?? node;
						}
					})
				);
			}
			expect(heights[1] - heights[0]).toBeGreaterThanOrEqual(8);
			expect(heights[2] - heights[1]).toBeGreaterThanOrEqual(4);
		});
});
