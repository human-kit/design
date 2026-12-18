import { expect, test, type Locator, type Page } from '@playwright/test';

// A day of a month reads in every state it can take: the number keeps 4.5:1 against the fill
// the cell actually paints, in the light and the dark theme. A state that turns the ink to the
// primary's white without the primary's fill under it (a selected day under the pointer took
// the hover grey) leaves an empty cell where the number was.
//
// The first part sets each combination of states on a real day of the calendar and reads what
// the recipe paints; the Date Picker and the Date Range Picker draw their days with the same
// recipe. The second hovers and focuses the selected day of each of the four parts for real.

const MIN = 4.5;
const TODAY = new Date('2026-11-26T12:00:00');

type Flag =
	| 'selected'
	| 'in-range'
	| 'range-start'
	| 'range-end'
	| 'hovered'
	| 'pressed'
	| 'focus-visible'
	| 'today'
	| 'outside-month'
	| 'disabled';

// What the primitive sets for each place a day can hold in a selection.
const SELECTIONS: Record<string, Flag[]> = {
	none: [],
	single: ['selected'],
	'range start': ['selected', 'in-range', 'range-start'],
	'range end': ['selected', 'in-range', 'range-end'],
	'range middle': ['selected', 'in-range'],
	'range of one day': ['selected', 'in-range', 'range-start', 'range-end']
};
const TOGGLES: Flag[] = [
	'hovered',
	'pressed',
	'focus-visible',
	'today',
	'outside-month',
	'disabled'
];
const ALL: Flag[] = [...new Set([...Object.values(SELECTIONS).flat(), ...TOGGLES])];

function combinations() {
	const out: { name: string; flags: Flag[] }[] = [];
	for (const [selection, base] of Object.entries(SELECTIONS)) {
		for (let mask = 0; mask < 1 << TOGGLES.length; mask++) {
			const on = TOGGLES.filter((_, i) => mask & (1 << i));
			out.push({ name: [selection, ...on].join(' + '), flags: [...base, ...on] });
		}
	}
	return out;
}

type Reading = { ratio: number; ink: string; fill: string };

/**
 * Runs in the page: the contrast of an element's text against what is painted under it, its own
 * background over every translucent one around it, down to the first opaque one. Colours are
 * resolved by a canvas, so any syntax the browser computes (oklch, color-mix) is read the same.
 */
function measure(node: Element): Reading {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 1;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	const layers: string[] = [];
	for (let el: Element | null = node; el; el = el.parentElement) {
		const bg = getComputedStyle(el).backgroundColor;
		layers.unshift(bg);
		ctx.clearRect(0, 0, 1, 1);
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, 1, 1);
		if (ctx.getImageData(0, 0, 1, 1).data[3] === 255) break;
	}
	const paint = (colors: string[]) => {
		ctx.clearRect(0, 0, 1, 1);
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, 1, 1);
		for (const color of colors) {
			ctx.fillStyle = color;
			ctx.fillRect(0, 0, 1, 1);
		}
		const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
		return [r, g, b];
	};
	const luminance = ([r, g, b]: number[]) => {
		const lin = (c: number) => {
			const s = c / 255;
			return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
	};
	const fill = paint(layers);
	const ink = paint([...layers, getComputedStyle(node).color]);
	const [a, b] = [luminance(fill), luminance(ink)].sort((x, y) => y - x);
	return {
		ratio: Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100,
		ink: `rgb(${ink.join(' ')})`,
		fill: `rgb(${fill.join(' ')})`
	};
}

async function load(page: Page, path: string) {
	await page.clock.setFixedTime(TODAY);
	await page.goto(path, { waitUntil: 'networkidle' });
}

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

for (const colorScheme of ['light', 'dark'] as const) {
	for (const [device, options] of [
		['desktop', {}],
		['phone', phone]
	] as const) {
		test.describe(`calendar day states, ${colorScheme}, ${device}`, () => {
			test.use({ colorScheme, ...options });

			test('every combination keeps 4.5:1 and shows its focus', async ({ page }) => {
				await load(page, '/docs/components/calendar');
				await page.mouse.move(0, 0);
				// A day of the playground's month, away from the selection and from today.
				const cell = page.locator('div[data-date="2026-11-04"]').first();
				await cell.waitFor();
				const failures = await cell.evaluate(
					(node, { combos, all, min, measureSource }) => {
						const read = new Function(`return (${measureSource})`)() as (n: Element) => Reading;
						const el = node as HTMLElement;
						// The ink eases in; the test reads where it lands.
						el.style.transition = 'none';
						const out: string[] = [];
						for (const { name, flags } of combos) {
							for (const flag of all) el.removeAttribute(`data-${flag}`);
							for (const flag of flags) el.setAttribute(`data-${flag}`, '');
							// The halo of the focus ring: 4px around the day, in every state.
							if (
								flags.includes('focus-visible') &&
								!getComputedStyle(el).boxShadow.includes('0px 0px 0px 4px')
							) {
								out.push(`${name}: no focus ring (${getComputedStyle(el).boxShadow})`);
							}
							// A day that cannot be taken is inactive: WCAG 1.4.3 does not hold it to the bar.
							if (flags.includes('disabled')) continue;
							const { ratio, ink, fill } = read(el);
							if (ratio < min) out.push(`${name}: ${ratio}:1 (${ink} on ${fill})`);
						}
						return out;
					},
					{ combos: combinations(), all: ALL, min: MIN, measureSource: measure.toString() }
				);
				expect(failures, failures.join('\n')).toEqual([]);
			});
		});
	}
}

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`calendar day ink under the pointer, ${colorScheme}`, () => {
		test.use({ colorScheme });

		async function expectLegible(day: Locator, state: string) {
			await day.evaluate((node) => ((node as HTMLElement).style.transition = 'none'));
			const { ratio, ink, fill } = await day.evaluate(
				(node, source) => (new Function(`return (${source})`)() as (n: Element) => Reading)(node),
				measure.toString()
			);
			expect(ratio, `${state}: ${ink} on ${fill}`).toBeGreaterThanOrEqual(MIN);
		}

		/** The selected day under the pointer, then focused from the keyboard under it. */
		async function hoverAndFocus(page: Page, day: Locator, name: string) {
			await expect(day).toHaveAttribute('data-selected');
			await day.hover();
			await expect(day).toHaveAttribute('data-hovered');
			await expectLegible(day, `${name}, selected + hovered`);
			await day.focus();
			await page.keyboard.press('ArrowRight');
			await page.keyboard.press('ArrowLeft');
			await day.hover();
			await expect(day).toHaveAttribute('data-focus-visible');
			await expectLegible(day, `${name}, selected + focused + hovered`);
		}

		test('the selected day under the pointer, in each part', async ({ page }) => {
			test.setTimeout(120_000);
			await load(page, '/docs/components/calendar');
			const single = page.locator('div[data-date="2026-11-20"]').first();
			await hoverAndFocus(page, single, 'Calendar');

			// Selecting today: the reported case, a day with the dot that is also the one taken.
			const today = page.locator('div[data-date="2026-11-26"]').first();
			await today.click();
			await hoverAndFocus(page, today, 'Calendar, today');

			const range = page.getByRole('grid').filter({ has: page.locator('[data-range-start]') });
			const end = page
				.locator('[aria-label="Treatment dates"] div[data-date="2026-11-19"]')
				.first();
			await expect(range.first()).toBeVisible();
			await hoverAndFocus(page, end, 'Range Calendar');

			// The pickers' popovers draw the same days: take one, open the popover again and hover it.
			const popoverDay = (date: string) =>
				page.locator(`div[data-date="${date}"]`).filter({ visible: true }).first();
			await load(page, '/docs/components/date-picker');
			const open = page.getByRole('button', { name: /^Choose/ }).first();
			await open.click();
			await popoverDay('2026-11-26').click();
			await expect(popoverDay('2026-11-26')).toBeHidden();
			await open.click();
			await hoverAndFocus(page, popoverDay('2026-11-26'), 'Date Picker');

			await load(page, '/docs/components/date-range-picker');
			await open.click();
			await popoverDay('2026-11-10').click();
			await popoverDay('2026-11-19').click();
			await expect(popoverDay('2026-11-19')).toBeHidden();
			await open.click();
			await hoverAndFocus(page, popoverDay('2026-11-19'), 'Date Range Picker');
		});
	});
}
