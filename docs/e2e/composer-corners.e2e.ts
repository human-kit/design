import { expect, test } from '@playwright/test';
import { applyFlags, flagSets, type FlagSet } from './theme-flags';

// A button in a corner of the composer has the same room to both edges, and the box's corner is
// the button's plus that room, so the two curves run parallel. `concentric.e2e.ts` passes over a
// circle, which is what these buttons are in the pill look.

/** In the page: how each corner button of each composer is off, in px. */
function measure() {
	// A squircle corner cuts less of its box than a round one of the same radius: by this much.
	const scaleOf = (element: Element) => {
		const shape = getComputedStyle(element).getPropertyValue('corner-top-left-shape');
		const k = shape === 'squircle' ? 2 : Number(/superellipse\(([\d.]+)\)/.exec(shape)?.[1] ?? 1);
		return (1 - Math.SQRT1_2) / (1 - Math.pow(2, -1 / Math.pow(2, k)));
	};
	/** The corner as the round one it stands for, as the browser draws it. */
	const radiusOf = (element: Element) => {
		const { width, height } = element.getBoundingClientRect();
		const css = parseFloat(getComputedStyle(element).borderTopLeftRadius);
		return Math.min(css, width / 2, height / 2) / scaleOf(element);
	};

	return [...document.querySelectorAll<HTMLElement>('[data-corners-of]')].flatMap((box) => {
		const root = box.querySelector('[data-composer-root]')!;
		const outer = root.getBoundingClientRect();
		const buttons = [...root.querySelectorAll('button')];
		// The send button, at the bottom end; the first of the toolbar, at the start.
		return [buttons.at(-1)!, buttons[0]].map((button) => {
			const inner = button.getBoundingClientRect();
			const send = button === buttons.at(-1);
			const top = !send && box.dataset.cornersOf!.endsWith('top');
			const across = send ? outer.right - inner.right : inner.left - outer.left;
			const down = top ? inner.top - outer.top : outer.bottom - inner.bottom;
			return {
				at: `${box.dataset.cornersOf}, ${send ? 'send' : 'toolbar'}`,
				across,
				down,
				corner: radiusOf(root) - (radiusOf(button) + Math.min(across, down))
			};
		});
	});
}

for (const density of ['compact', 'touch'] as const) {
	test(`the composer's corner buttons are balanced, ${density}`, async ({ page }) => {
		test.setTimeout(90_000);
		await page.goto('/lab/composer-corners', { waitUntil: 'networkidle' });
		await page.locator('[data-composer-root] button').first().waitFor();
		await page.evaluate((value) => (document.documentElement.dataset.density = value), density);

		for (const flags of Object.keys(flagSets) as FlagSet[]) {
			await applyFlags(page, flags);
			const corners = await page.evaluate(measure);
			expect(corners).toHaveLength(48);
			const off = corners.filter(
				({ across, down, corner }) => Math.abs(across - down) > 0.25 || Math.abs(corner) > 0.75
			);
			expect(off, `under the flags "${flags}"`).toEqual([]);
		}
	});
}
