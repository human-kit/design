import { expect, test, type Page } from '@playwright/test';

// On touch a field keeps the look its `variant` asks for: the outline one is white with an edge, as
// under a mouse, and the filled one, which a field that names none takes, is flat grey. Until 0.8.4
// the touch density painted every field filled, whatever its variant. The lab page lays out each look of an Input, a Select's field and a
// Time Picker, each box marked with `data-look`.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

// How each part's box is found for a look: the time picker's root takes no data attribute, so it
// is the box inside a wrapper that names the look.
const parts = {
	Input: (look: string) => `input[data-look="${look}"]`,
	Select: (look: string) => `button[data-look="${look}"]`,
	'Time Picker': (look: string) => `[data-time-look="${look}"] > div`
} as const;

type Find = (typeof parts)[keyof typeof parts];

const looks = ['outline', 'filled', 'ghost', 'underline'] as const;

type Face = {
	background: string;
	shadow: string;
	borderBottom: string;
	radius: string;
};

async function load(page: Page) {
	await page.goto('/lab/touch');
	await page.locator('main[data-hydrated]').waitFor();
}

async function face(page: Page, find: Find, look: string): Promise<Face> {
	const box = page.locator(`[data-family="variants"] ${find(look)}`);
	await expect(box).toHaveCount(1);
	return box.evaluate((node) => {
		const style = getComputedStyle(node);
		return {
			background: style.backgroundColor,
			shadow: style.boxShadow,
			borderBottom: style.borderBottomWidth,
			radius: style.borderTopLeftRadius
		};
	});
}

const transparent = 'rgba(0, 0, 0, 0)';
/**
 * Whether a box shadow draws the ring every boxed field has: a hairline of spread (half a pixel on
 * a fine screen) with no offset and no blur, in a colour that shows. A look with no ring may still
 * list transparent shadows.
 */
const hasRing = (shadow: string) =>
	shadow
		.split(/,(?![^(]*\))/)
		.some(
			(layer) => /0px 0px 0px (1|0\.5)px/.test(layer) && !/rgba\(0, 0, 0, 0\)|\/ 0\)/.test(layer)
		);

test.describe('every look of a field on touch', () => {
	test.use(phone);

	for (const [name, find] of Object.entries(parts)) {
		test(`${name}: each variant renders its own look`, async ({ page }) => {
			await load(page);
			const faces = Object.fromEntries(
				await Promise.all(looks.map(async (look) => [look, await face(page, find, look)] as const))
			) as Record<(typeof looks)[number], Face>;

			// The outline: an edge around a white box, not the filled grey.
			expect(hasRing(faces.outline.shadow)).toBe(true);
			expect(faces.outline.background).not.toBe(transparent);
			expect(faces.outline.background).not.toBe(faces.filled.background);

			// The filled: the grey, with no edge.
			expect(faces.filled.background).not.toBe(transparent);
			expect(hasRing(faces.filled.shadow)).toBe(false);

			// The ghost: no box at rest.
			expect(faces.ghost.background).toBe(transparent);
			expect(hasRing(faces.ghost.shadow)).toBe(false);

			// The underline: a line under the value, a square corner, no fill.
			expect(faces.underline.background).toBe(transparent);
			expect(faces.underline.borderBottom).toBe('1px');
			expect(faces.underline.radius).toBe('0px');

			// Four looks, four faces.
			const distinct = new Set(looks.map((look) => JSON.stringify(faces[look])));
			expect(distinct.size).toBe(looks.length);
		});
	}

	test('a field matches its look under a mouse', async ({ browser }) => {
		const mouse = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const touch = await browser.newContext(phone);
		const [onMouse, onTouch] = await Promise.all([mouse.newPage(), touch.newPage()]);
		await Promise.all([load(onMouse), load(onTouch)]);
		for (const find of Object.values(parts)) {
			for (const look of ['outline', 'filled'] as const) {
				const [a, b] = await Promise.all([face(onMouse, find, look), face(onTouch, find, look)]);
				expect(b.background).toBe(a.background);
				expect(hasRing(b.shadow)).toBe(look === 'outline');
			}
		}
		await Promise.all([mouse.close(), touch.close()]);
	});
});
