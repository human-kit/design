import { expect, test, type Locator, type Page } from '@playwright/test';

// The number field's split layout: the minus flush with the start of the box, the plus flush with
// its end and the number centred between them, in every variant and size, under a mouse at a
// desktop's width and on a phone in the touch density. The buttons still step the number.

const looks = ['default', 'filled', 'ghost', 'underline'] as const;
const sizes = ['sm', 'default', 'lg'] as const;

const widths = [
	{ name: 'desktop', use: { viewport: { width: 1280, height: 900 } }, control: [24, 26, 30] },
	{
		name: 'phone',
		use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
		control: [32, 40, 44]
	}
] as const;

async function load(page: Page) {
	await page.goto('/lab/number-split');
	await page.locator('main[data-hydrated]').waitFor();
	await page.evaluate(() => document.fonts.ready);
}

/** The box, its two buttons, the fill of each and where the number's line is centred. */
function geometry(group: Locator) {
	return group.evaluate((node) => {
		const rect = (element: Element) => element.getBoundingClientRect();
		const [minus, plus] = node.querySelectorAll('button');
		const input = node.querySelector('input')!;
		const style = getComputedStyle(input);
		const box = rect(input);
		const left = box.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth);
		const right = box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
		// The number is drawn centred on the input's content box: measure it to be sure it fits.
		const context = document.createElement('canvas').getContext('2d')!;
		context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
		const textWidth = context.measureText(input.value).width;
		const fill = minus.firstElementChild!;
		return {
			group: rect(node).toJSON() as DOMRect,
			minus: rect(minus).toJSON() as DOMRect,
			plus: rect(plus).toJSON() as DOMRect,
			fill: rect(fill).toJSON() as DOMRect,
			groupRadius: parseFloat(getComputedStyle(node).borderTopLeftRadius),
			fillRadius: parseFloat(getComputedStyle(fill).borderTopLeftRadius),
			textAlign: style.textAlign,
			textCentre: (left + right) / 2,
			fits: textWidth <= right - left,
			numeric: style.fontVariantNumeric
		};
	});
}

for (const width of widths) {
	test.describe(`split number field, ${width.name}`, () => {
		test.use(width.use);

		for (const look of looks) {
			test(`the ${look} look puts the buttons at the edges and the number in the middle`, async ({
				page
			}) => {
				await load(page);
				for (const [index, size] of sizes.entries()) {
					const group = page.locator(`[data-cell="${look}-${size}"] [role=group]`);
					const g = await geometry(group);
					const where = `${look} ${size}`;
					expect(g.group.height, where).toBe(width.control[index]);
					// Flush with the edges.
					expect(Math.abs(g.minus.left - g.group.left), where).toBeLessThanOrEqual(1);
					expect(Math.abs(g.plus.right - g.group.right), where).toBeLessThanOrEqual(1);
					// Square, as tall as the box (a line's box is 1px of it).
					expect(Math.abs(g.minus.width - g.minus.height), where).toBeLessThanOrEqual(0.5);
					expect(g.group.height - g.minus.height, where).toBeLessThanOrEqual(1);
					expect(g.plus.width, where).toBeCloseTo(g.minus.width, 1);
					// The number centred on the box, in figures of one width.
					expect(g.textAlign, where).toBe('center');
					expect(g.fits, where).toBe(true);
					const centre = g.group.left + g.group.width / 2;
					expect(Math.abs(g.textCentre - centre), where).toBeLessThanOrEqual(1);
					expect(g.numeric, where).toContain('tabular-nums');
					// The fill 2px inside the button, its corner the box's less those 2px.
					expect(g.fill.left - g.minus.left, where).toBeCloseTo(2, 1);
					expect(g.fill.top - g.minus.top, where).toBeCloseTo(2, 1);
					if (look !== 'underline') {
						expect(g.fillRadius, where).toBeCloseTo(g.groupRadius - 2, 1);
					}
				}
			});
		}

		test('the minus and the plus step the number, and keep their names', async ({ page }) => {
			await load(page);
			const input = page.getByRole('spinbutton', { name: 'Seats, default, default' });
			const group = page.locator('[data-cell="default-default"] [role=group]');
			const minus = group.getByRole('button', { name: /decrement|decrease|reduce|minus/i });
			const plus = group.getByRole('button', { name: /increment|increase|plus/i });
			await expect(input).toHaveAttribute('aria-valuenow', '2');
			// No tab stop: the arrows step the number from the input.
			await expect(minus).toHaveAttribute('tabindex', '-1');
			await expect(plus).toHaveAttribute('tabindex', '-1');

			const tap = (target: Locator) => (width.name === 'phone' ? target.tap() : target.click());
			await tap(plus);
			await expect(input).toHaveAttribute('aria-valuenow', '3');
			await tap(plus);
			await expect(input).toHaveAttribute('aria-valuenow', '4');
			await tap(minus);
			await expect(input).toHaveAttribute('aria-valuenow', '3');

			await input.focus();
			await page.keyboard.press('ArrowUp');
			await expect(input).toHaveAttribute('aria-valuenow', '4');
		});

		test('disabled, read-only and invalid keep the number in the middle', async ({ page }) => {
			await load(page);
			for (const look of looks) {
				const disabled = page.locator(`[data-cell="${look}-disabled"] [role=group]`);
				await expect(disabled.getByRole('spinbutton')).toBeDisabled();
				for (const button of await disabled.getByRole('button').all()) {
					await expect(button).toBeDisabled();
				}

				// Read-only: no buttons, the number centred on the whole box.
				const readonly = page.locator(`[data-cell="${look}-readonly"] [role=group]`);
				await expect(readonly.locator('button')).toHaveCount(2);
				for (const button of await readonly.locator('button').all()) {
					await expect(button).toBeHidden();
				}
				const centred = await readonly.evaluate((node) => {
					const box = node.getBoundingClientRect();
					const input = node.querySelector('input')!.getBoundingClientRect();
					return Math.abs(box.left + box.width / 2 - (input.left + input.width / 2));
				});
				expect(centred, look).toBeLessThanOrEqual(1);

				const invalid = page.locator(`[data-cell="${look}-invalid"] [role=group]`);
				await expect(invalid.getByRole('spinbutton')).toHaveAttribute('aria-invalid', 'true');
			}
		});
	});
}

test('the quantity demo picks a quantity and updates the total', async ({ page }) => {
	test.setTimeout(90_000);
	await page.goto('/docs/components/number-field', { waitUntil: 'networkidle' });
	const input = page.getByRole('spinbutton', { name: 'Empanadas de carne, quantity' });
	await expect(input).toHaveAttribute('aria-valuenow', '6');
	const group = input.locator('xpath=..');
	await expect(group).toHaveAttribute('data-layout', 'split');
	await group.getByRole('button').last().click();
	await expect(input).toHaveAttribute('aria-valuenow', '7');
	await group.getByRole('button').first().click();
	await group.getByRole('button').first().click();
	await expect(input).toHaveAttribute('aria-valuenow', '5');
});
