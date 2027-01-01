import { expect, test, type Page } from '@playwright/test';

/*
 * Every part that is a field takes the four looks, and no two of them may draw the same box at
 * rest. /lab/field-looks draws each part once in each look.
 */

const LOOKS = ['outline', 'filled', 'ghost', 'underline'] as const;

/** The parts whose box the field recipe draws. A `Field` draws no box: it holds one of these. */
const FIELDS = [
	'input',
	'textarea',
	'number-field',
	'search-field',
	'pin-input',
	'tags-input',
	'mention',
	'composer',
	'select',
	'combobox',
	'combobox-chips',
	'autocomplete',
	'date-picker',
	'date-range-picker',
	'time-picker',
	'color-picker'
];

/** What draws the box of each look at rest: its fill, its shadows and the line under it. */
function boxes(page: Page, part: string, selector: string) {
	return page.locator(`[data-part="${part}"]`).evaluate(
		(row, { looks, selector }) =>
			looks.map((look) => {
				const element = row.querySelector(`[data-look="${look}"] ${selector}`);
				if (!element) return `no box for ${look}`;
				const style = getComputedStyle(element);
				return [
					style.backgroundColor,
					style.boxShadow,
					style.borderBottomWidth,
					style.borderBottomColor
				].join(' | ');
			}),
		{ looks: LOOKS, selector }
	);
}

for (const theme of ['light', 'dark'] as const) {
	test(`the four looks of every field part draw four boxes, ${theme}`, async ({ page }) => {
		await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
		await page.goto('/lab/field-looks');
		await page.locator('[data-hydrated-fields]').waitFor();
		await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark)/);

		for (const part of FIELDS) {
			const drawn = await boxes(page, part, '.field-box');
			expect(drawn.join(), part).not.toContain('no box');
			expect(new Set(drawn).size, `${part}: ${drawn.join('\n')}`).toBe(4);
		}

		// A select drawn as a button is the button of that name; `underline` is the ghost one. Inline,
		// each is a light mark around the value, and the underline one a line under the words,
		// which is no box.
		const button = await boxes(page, 'select-button', 'button');
		expect(new Set(button).size, button.join('\n')).toBe(3);
		const inline = await boxes(page, 'select-inline', 'button');
		expect(new Set(inline.slice(0, 3)).size, inline.join('\n')).toBe(3);
	});
}
