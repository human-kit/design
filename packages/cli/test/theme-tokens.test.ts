import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The theme's density tokens, read from the file a project gets. Nested corners have to be
// concentric: a row sits `--panel-pad` inside its panel, so its corner is the panel's less that
// room. These tests hold the relations in the theme itself, for both densities; the docs' e2e
// suite checks the same thing on the drawn pages. Each density writes its corners as design
// values (`--control-corner`, `--panel-corner`); the radii the parts read are derived from them
// by the theme flags' block, which also scales them for squircle and rounds them for pill.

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

/** The radii the parts read, as the flags' block derives them with every flag off. */
function radii(tokens: Map<string, string>) {
	const panel = px(tokens, '--panel-corner');
	return {
		panel,
		row: panel - px(tokens, '--panel-pad'),
		control: px(tokens, '--control-corner'),
		controlSm: px(tokens, '--control-corner-sm')
	};
}

const flags = block(':root,\n[data-density],\n[data-shape],');

describe('the flags block', () => {
	it("derives a row's corner from its panel's, less the room between them, scaled alike", () => {
		// Under the pill flag it stays unscaled and never 9999px: a row of two lines is no stadium.
		expect(flags.get('--panel-radius')).toBe('calc(var(--panel-round) * var(--corner-scale))');
		expect(flags.get('--row-radius')?.replace(/\s+/g, ' ')).toBe(
			'calc( (var(--panel-round) - var(--panel-pad)) * (var(--corner-scale) + (1 - var(--corner-scale)) * var(--pill)) )'
		);
	});

	it("reads each density's corners, scaled, or a pill", () => {
		expect(flags.get('--control-radius')).toBe(
			'max(calc(var(--control-corner) * var(--corner-scale)), var(--pill-radius))'
		);
		expect(flags.get('--control-radius-sm')?.replace(/\s+/g, ' ')).toBe(
			'max( calc(var(--control-corner-sm) * var(--corner-scale)), var(--pill-radius) )'
		);
	});
});

describe.each(Object.entries(densities))('the %s density', (_, tokens) => {
	it("gives a control the corner of a row: a footer's buttons sit a panel's room in", () => {
		// The dialog's and the drawer's footer, and their close button, set controls
		// `--panel-pad` inside the panel: the control's corner has to be the row's.
		expect(radii(tokens).control).toBe(radii(tokens).row);
	});

	it('keeps every corner positive and under half the height it rounds', () => {
		const r = radii(tokens);
		expect(r.row).toBeGreaterThan(0);
		expect(r.row).toBeLessThan(px(tokens, '--row-height') / 2);
		expect(r.control).toBeLessThan(px(tokens, '--control-height') / 2);
		expect(r.controlSm).toBeLessThan(px(tokens, '--control-height-sm') / 2);
		// A chip set 2px inside a control (a segment's, a field's button) takes the control's corner
		// less 2px: that has to stay a corner.
		expect(r.control - 2).toBeGreaterThan(0);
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
			panel: radii(touch).panel,
			pad: px(touch, '--panel-pad'),
			row: radii(touch).row,
			control: radii(touch).control,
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
