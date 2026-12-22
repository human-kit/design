import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The theme's density tokens, read from the file a project gets. Nested corners have to be
// concentric: a row sits `--panel-pad` inside its panel, so its corner is the panel's less that
// room. These tests hold the relations in the theme itself, for both densities; the docs' e2e
// suite checks the same thing on the drawn pages.

const here = dirname(fileURLToPath(import.meta.url));
const theme = readFileSync(join(here, '../../../registry/src/styles/theme.css'), 'utf8').replace(
	/\r\n/g,
	'\n'
);

/** The declarations of the first rule whose selector starts as given, as a map. */
function block(selectorStart: string) {
	const start = theme.indexOf(selectorStart);
	if (start === -1) throw new Error(`No rule starts with ${selectorStart}`);
	const open = theme.indexOf('{', start);
	const close = theme.indexOf('}', open);
	const body = theme.slice(open + 1, close);
	const tokens = new Map<string, string>();
	for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
		tokens.set(match[1], match[2].trim());
	return tokens;
}

const densities = {
	compact: block(":root,\n[data-density='compact'] {"),
	'touch (coarse pointer)': block(":root:not([data-density='compact']) {"),
	'touch (data-density)': block("[data-density='touch'] {")
};

/** A length in px: rem at 16px, px as is, and a calc of the two tokens it derives from. */
function px(tokens: Map<string, string>, name: string): number {
	const value = tokens.get(name);
	if (value === undefined) throw new Error(`${name} is not set`);
	const derived = value.match(/^calc\(var\((--[\w-]+)\)\s*-\s*var\((--[\w-]+)\)\)$/);
	if (derived) return px(tokens, derived[1]) - px(tokens, derived[2]);
	if (value.endsWith('rem')) return parseFloat(value) * 16;
	if (value.endsWith('px')) return parseFloat(value);
	throw new Error(`${name}: ${value} is not a length`);
}

describe.each(Object.entries(densities))('the %s density', (_, tokens) => {
	it("derives a row's corner from its panel's, less the room between them", () => {
		expect(tokens.get('--row-radius')).toBe('calc(var(--panel-radius) - var(--panel-pad))');
	});

	it("gives a control the corner of a row: a footer's buttons sit a panel's room in", () => {
		// The dialog's and the drawer's footer, and their close button, set controls
		// `--panel-pad` inside the panel: the control's corner has to be the row's.
		expect(px(tokens, '--control-radius')).toBe(px(tokens, '--row-radius'));
	});

	it('keeps every corner positive and under half the height it rounds', () => {
		expect(px(tokens, '--row-radius')).toBeGreaterThan(0);
		expect(px(tokens, '--row-radius')).toBeLessThan(px(tokens, '--row-height') / 2);
		expect(px(tokens, '--control-radius')).toBeLessThan(px(tokens, '--control-height') / 2);
		expect(px(tokens, '--control-radius-sm')).toBeLessThan(px(tokens, '--control-height-sm') / 2);
		// A chip set 2px inside a control (a segment's, a field's button) takes the control's corner
		// less 2px: that has to stay a corner.
		expect(px(tokens, '--control-radius') - 2).toBeGreaterThan(0);
	});
});

describe('the touch density', () => {
	it('is the same under a coarse pointer and under data-density="touch"', () => {
		expect(Object.fromEntries(densities['touch (coarse pointer)'])).toEqual(
			Object.fromEntries(densities['touch (data-density)'])
		);
	});

	it('sets every token the compact density sets', () => {
		expect([...densities['touch (data-density)'].keys()].sort()).toEqual(
			[...densities.compact.keys()].sort()
		);
	});

	it('keeps the corners of today and changes the heights', () => {
		const touch = densities['touch (data-density)'];
		expect({
			panel: px(touch, '--panel-radius'),
			pad: px(touch, '--panel-pad'),
			row: px(touch, '--row-radius'),
			control: px(touch, '--control-radius'),
			rowHeight: px(touch, '--row-height'),
			controlHeight: px(touch, '--control-height'),
			sectionHeight: px(touch, '--section-height')
		}).toEqual({
			panel: 13,
			pad: 4,
			row: 9,
			control: 9,
			rowHeight: 36,
			controlHeight: 40,
			sectionHeight: 40
		});
	});
});

// A density subtree swaps a light grey or primary only while the one around it is still the kit's
// own, which the theme tells by comparing with `--hk-*`: a value changed in one place only would
// silently stop the swap.
describe('the light colours that change with the density', () => {
	const base = block(':root {\n\tcolor-scheme: light;');
	const references = block(':root {\n\t--hk-ink:');
	const compact = [...references].filter(([name]) => !name.endsWith('-touch'));

	it('has a touch value for every compact one', () => {
		expect(references.size).toBe(compact.length * 2);
		for (const [name] of compact) expect(references.has(`${name}-touch`)).toBe(true);
	});

	it.each(compact)('%s is the value of the base theme', (name, value) => {
		expect(value).toBe(base.get(name.replace('--hk-', '--')));
	});
});
