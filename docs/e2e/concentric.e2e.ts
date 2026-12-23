import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// Nested corners have to be concentric: a rounded box set a few pixels inside a rounded box,
// near one of its corners, takes the outer corner less the room between them, so the two curves
// run parallel. A row in a menu, a button in a footer, a chip in a rail: a corner that is a pixel
// too round or too square reads as a mistake before anyone can say why.
//
// The test visits every component's page and the lab pages, in the compact and the touch density,
// at a desktop's width and at a phone's, and checks every element with a rounded corner against
// the nearest rounded box around it. It fails with the page, the element, the corner, the radii
// and the room between them.

/** How close to the outer corner an inner box has to sit, on both axes, to be nested in it. */
const NEAR = { min: 0.75, max: 8.5 };
/** How far off the ideal radius a corner may be: the rounding of sub-pixel layouts. */
const TOLERANCE = 1;

const registryDir = join(import.meta.dirname, '..', 'static', 'r');
const components = readdirSync(registryDir)
	.filter((file) => file.endsWith('.json') && file !== 'index.json')
	.map((file) => JSON.parse(readFileSync(join(registryDir, file), 'utf8')))
	.filter((item) => item.type === 'registry:ui')
	.map((item) => item.name as string)
	.sort();

const pages = [
	...components.map((name) => `/docs/components/${name}`),
	'/lab/touch',
	'/lab/number-split',
	'/lab/lists',
	'/lab/menu',
	'/lab/overlays',
	'/lab/drag',
	'/lab/settings'
];

type Violation = {
	element: string;
	container: string;
	corner: string;
	outer: number;
	inset: [number, number];
	inner: number;
	expected: string;
};

/**
 * Runs in the page: every element with a rounded corner, against the nearest rounded box around
 * it. Radii are the used ones: a percentage resolved on the box, and every radius scaled down as
 * the browser does when two of them add up to more than their side.
 */
function findViolations({ near, tolerance }: { near: typeof NEAR; tolerance: number }) {
	type Corners = { tl: number; tr: number; br: number; bl: number };

	function length(value: string, size: number) {
		const first = value.trim().split(/\s+/)[0] ?? '0';
		if (first.endsWith('%')) return (parseFloat(first) / 100) * size;
		return parseFloat(first) || 0;
	}

	function radiiOf(element: Element, rect: DOMRect): Corners {
		const css = getComputedStyle(element);
		const { width: w, height: h } = rect;
		const both = (value: string) => {
			const [x, y = x] = value.trim().split(/\s+/);
			return Math.min(length(x, w), length(y, h));
		};
		const r = {
			tl: both(css.borderTopLeftRadius),
			tr: both(css.borderTopRightRadius),
			br: both(css.borderBottomRightRadius),
			bl: both(css.borderBottomLeftRadius)
		};
		// CSS Backgrounds 3, 5.5: radii that overlap are scaled down together.
		const f = Math.min(
			1,
			w / (r.tl + r.tr || Infinity),
			w / (r.bl + r.br || Infinity),
			h / (r.tl + r.bl || Infinity),
			h / (r.tr + r.br || Infinity)
		);
		return { tl: r.tl * f, tr: r.tr * f, br: r.br * f, bl: r.bl * f };
	}

	const rounded = (r: Corners) => r.tl + r.tr + r.br + r.bl > 0.25;

	function shown(element: Element, rect: DOMRect) {
		if (rect.width < 2 || rect.height < 2) return false;
		const css = getComputedStyle(element);
		return css.visibility !== 'hidden' && css.display !== 'none' && element.checkVisibility();
	}

	function describe(element: Element) {
		const parts: string[] = [];
		let node: Element | null = element;
		for (let depth = 0; node && depth < 3; depth++, node = node.parentElement) {
			let part = node.tagName.toLowerCase();
			const role = node.getAttribute('role');
			if (role) part += `[role=${role}]`;
			const data = [...node.attributes]
				.filter(({ name }) =>
					/^data-(slot|settings|select|drawer|family|choice|sortable)/.test(name)
				)
				.map(({ name, value }) => (value ? `[${name}=${value}]` : `[${name}]`))
				.join('');
			part += data;
			const label = node.getAttribute('aria-label');
			if (label) part += `[aria-label="${label.slice(0, 30)}"]`;
			if (depth === 0) {
				const text = (node.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
				if (text) part += ` "${text}"`;
			}
			parts.unshift(part);
		}
		return parts.join(' > ');
	}

	const violations: Violation[] = [];
	for (const element of document.querySelectorAll('body *')) {
		if (element instanceof SVGElement && !(element instanceof SVGSVGElement)) continue;
		const rect = element.getBoundingClientRect();
		if (!shown(element, rect)) continue;
		const inner = radiiOf(element, rect);
		if (!rounded(inner)) continue;
		// A circle or a pill is round by design: its corner is half its height, whatever holds it.
		if (
			Math.max(inner.tl, inner.tr, inner.br, inner.bl) >=
			Math.min(rect.width, rect.height) / 2 - 0.5
		)
			continue;

		// The nearest box around it with a rounded corner.
		let container = element.parentElement;
		let outer: Corners | null = null;
		let box: DOMRect | null = null;
		while (container && container !== document.body) {
			const candidate = container.getBoundingClientRect();
			const radii = radiiOf(container, candidate);
			if (rounded(radii) && shown(container, candidate)) {
				outer = radii;
				box = candidate;
				break;
			}
			container = container.parentElement;
		}
		if (!container || !outer || !box) continue;

		const insets = {
			tl: [rect.left - box.left, rect.top - box.top],
			tr: [box.right - rect.right, rect.top - box.top],
			br: [box.right - rect.right, box.bottom - rect.bottom],
			bl: [rect.left - box.left, box.bottom - rect.bottom]
		} as const;
		for (const corner of ['tl', 'tr', 'br', 'bl'] as const) {
			const [dx, dy] = insets[corner];
			const nested = [dx, dy].every((d) => d >= near.min && d <= near.max);
			if (!nested || outer[corner] < 0.25) continue;
			// Parallel curves: the outer radius less the room. With a different room on each axis the
			// ideal lies between the two.
			const low = Math.max(0, outer[corner] - Math.max(dx, dy)) - tolerance;
			const high = Math.max(0, outer[corner] - Math.min(dx, dy)) + tolerance;
			if (inner[corner] >= low && inner[corner] <= high) continue;
			violations.push({
				element: describe(element),
				container: describe(container),
				corner,
				outer: Math.round(outer[corner] * 100) / 100,
				inset: [Math.round(dx * 100) / 100, Math.round(dy * 100) / 100],
				inner: Math.round(inner[corner] * 100) / 100,
				expected:
					Math.abs(high - low - 2 * tolerance) < 0.01
						? `${Math.round((low + tolerance) * 100) / 100}`
						: `${Math.round((low + tolerance) * 100) / 100}–${Math.round((high - tolerance) * 100) / 100}`
			});
		}
	}
	return violations;
}

async function check(page: Page, path: string) {
	// A demo far from view starts its entrance only when the measure first lays it out: with
	// reduced motion there is none to catch mid-scale.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(path);
	await page.locator('main').first().waitFor();
	// Let the fonts, the hydration and any enter animation settle: an element mid-scale measures
	// a different room.
	await page.evaluate(() => document.fonts.ready);
	await page.waitForLoadState('networkidle');
	await page.waitForTimeout(300);
	const density = await page.evaluate(() => document.documentElement.dataset.density);
	expect(density, 'the density the test asked for').toBeTruthy();
	return page.evaluate(findViolations, { near: NEAR, tolerance: TOLERANCE });
}

function report(path: string, violations: Violation[]) {
	return violations
		.map(
			(v) =>
				`${path}: ${v.element}\n    in ${v.container}\n    ${v.corner} corner: ${v.inner}px, expected ${v.expected}px ` +
				`(outer ${v.outer}px, inset ${v.inset[0]} x ${v.inset[1]}px)`
		)
		.join('\n');
}

// At the desktop's width and at a phone's: a narrow page wraps, stacks and scrolls the parts
// differently, and puts other boxes near other corners (a column's name at the end of a table
// that scrolls across, the props of a playground in a settings list).
const widths = [
	{ name: 'desktop', viewport: undefined },
	{ name: 'phone', viewport: { width: 390, height: 844 } }
] as const;

for (const { name: width, viewport } of widths) {
	for (const density of ['compact', 'touch'] as const) {
		test.describe(`${density} density, ${width} width`, () => {
			if (viewport) test.use({ viewport });
			for (const path of pages) {
				test(`nested corners are concentric on ${path}`, async ({ page }) => {
					// Before the page's own code: a part that reads the density as it mounts reads this one.
					// The script runs before the parser has made <html>, thus it waits for it.
					await page.addInitScript((value) => {
						const apply = () => {
							if (!document.documentElement) return false;
							document.documentElement.dataset.density = value;
							return true;
						};
						if (apply()) return;
						const observer = new MutationObserver(() => apply() && observer.disconnect());
						observer.observe(document, { childList: true });
					}, density);
					const violations = await check(page, path);
					// A full list across the run, for a sweep: CONCENTRIC_OUT=file.jsonl.
					if (process.env.CONCENTRIC_OUT && violations.length > 0) {
						const lines = violations.map(
							(v) => JSON.stringify({ path, density, width, ...v }) + '\n'
						);
						appendFileSync(process.env.CONCENTRIC_OUT, lines.join(''));
					}
					expect(violations, report(path, violations)).toEqual([]);
				});
			}
		});
	}
}
