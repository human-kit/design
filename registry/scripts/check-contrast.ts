/**
 * Checks the color pairs of the theme against WCAG 2.2, in the light and the dark theme.
 *
 *   - 4.5:1 for text on its surface (1.4.3).
 *   - 3:1 for the focus ring on a surface, and for decorative ink (1.4.11).
 *
 * The tokens must be `oklch(L C H)` values. A translucent one, `oklch(L C H / A)`, is a tint: it is
 * blended over each ground it can rest on and judged on the worst. Exits with 1 when a pair fails.
 */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Pair = { fg: string; bg: string; min: number };

const TEXT = 4.5;
const NON_TEXT = 3;

const SURFACES = ['canvas', 'surface', 'overlay'];
const TONES = ['gray', 'blue', 'cyan', 'teal', 'green', 'amber', 'orange', 'red', 'pink', 'violet'];

const PAIRS: Pair[] = [
	...SURFACES.flatMap((bg) => [
		{ fg: 'ink', bg, min: TEXT },
		{ fg: 'ink-muted', bg, min: TEXT },
		{ fg: 'primary-ink', bg, min: TEXT },
		{ fg: 'danger-ink', bg, min: TEXT },
		// The focus ring identifies the focused control (1.4.11).
		{ fg: 'ring', bg, min: NON_TEXT }
	]),
	{ fg: 'ink', bg: 'hover', min: TEXT },
	{ fg: 'ink-muted', bg: 'hover', min: TEXT },
	{ fg: 'ink', bg: 'selected', min: TEXT },
	{ fg: 'ink-muted', bg: 'surface-muted', min: TEXT },
	{ fg: 'on-primary', bg: 'primary', min: TEXT },
	{ fg: 'on-primary', bg: 'primary-hover', min: TEXT },
	{ fg: 'primary-ink', bg: 'primary-soft', min: TEXT },
	{ fg: 'on-danger', bg: 'danger', min: TEXT },
	{ fg: 'on-danger', bg: 'danger-hover', min: TEXT },
	{ fg: 'danger-ink', bg: 'hover', min: TEXT },
	// The words on a field and on a filled button, which are tints over whatever they stand on.
	...['field', 'field-hover', 'filled', 'filled-hover', 'filled-pressed'].map((bg) => ({
		fg: 'ink',
		bg,
		min: TEXT
	})),
	{ fg: 'ink-muted', bg: 'field', min: TEXT },
	// A destructive filled button keeps its grey: only its words are red.
	{ fg: 'danger-ink', bg: 'filled', min: TEXT },
	{ fg: 'danger-ink', bg: 'field', min: TEXT },
	// A placeholder in a field, held to the bar of the other decorative ink.
	{ fg: 'ink-subtle', bg: 'field', min: NON_TEXT },
	// The top of the primary button, where its gradient is lightest.
	{ fg: 'on-primary', bg: 'primary-sheen', min: TEXT },
	{ fg: 'on-danger', bg: 'danger-sheen', min: TEXT },
	// The +N count at the end of an avatar group.
	{ fg: 'avatar-count-ink', bg: 'avatar-count', min: TEXT },
	// The fill of a progress bar or ring carries the value, thus it is held to the non-text bar
	// on every ground it sits on, in each tone it takes.
	...SURFACES.flatMap((bg) =>
		['primary-ink', 'success-ink', 'warning-ink', 'danger-ink'].map((fg) => ({
			fg,
			bg,
			min: NON_TEXT
		}))
	),
	// Placeholders and icons that only decorate: held to the non-text bar.
	{ fg: 'ink-subtle', bg: 'canvas', min: NON_TEXT },
	...TONES.flatMap((tone) => [
		{ fg: `tone-${tone}-ink`, bg: `tone-${tone}-soft`, min: TEXT },
		{ fg: `tone-${tone}-ink`, bg: 'canvas', min: TEXT },
		// An avatar's white initials on its muted fill.
		{ fg: `tone-${tone}-fill-ink`, bg: `tone-${tone}-fill`, min: TEXT },
		// A badge's words on its tint, and its dot, held to the non-text bar like a mark.
		{ fg: `tone-${tone}-tint-ink`, bg: `tone-${tone}-tint`, min: TEXT },
		{ fg: `tone-${tone}-tint-dot`, bg: `tone-${tone}-tint`, min: NON_TEXT }
	]),
	// The alert. Its close on a white card is drawn in the subtle grey; its mark and its `bar`
	// rule carry the tone on that card (the solid fills fall under 3:1 there, thus the ink).
	{ fg: 'ink-subtle', bg: 'surface', min: NON_TEXT },
	...['gray', 'blue', 'green', 'amber', 'red'].map((tone) => ({
		fg: `tone-${tone}-ink`,
		bg: 'surface',
		min: NON_TEXT
	}))
	// Its `tint` look keeps the words, the mark and the close in the tint's ink and dot, checked
	// above with the badge: the muted and subtle greys are never set on a tint.
];

type Rgb = [number, number, number];

/** OKLCH to sRGB, gamma encoded, each channel from 0 to 1. */
function rgb(l: number, c: number, h: number): Rgb {
	const hr = (h * Math.PI) / 180;
	const a = c * Math.cos(hr);
	const b = c * Math.sin(hr);

	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

	const encode = (v: number) => {
		const x = Math.min(1, Math.max(0, v));
		return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
	};
	return [
		encode(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
		encode(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
		encode(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_)
	];
}

/** The WCAG relative luminance of a gamma-encoded sRGB colour. */
function luminance([r, g, b]: Rgb) {
	const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	return 0.2126 * decode(r) + 0.7152 * decode(g) + 0.0722 * decode(b);
}

/** A tint over a ground, blended as a browser does: in gamma-encoded sRGB. */
function blend(tint: Rgb, alpha: number, ground: Rgb): Rgb {
	return [0, 1, 2].map((i) => tint[i] * alpha + ground[i] * (1 - alpha)) as Rgb;
}

/** The grounds a tint can rest on: the page, a box, and a floating panel. */
const GROUNDS = ['canvas', 'surface', 'overlay'];

function contrast(a: number, b: number) {
	const [hi, lo] = a > b ? [a, b] : [b, a];
	return (hi + 0.05) / (lo + 0.05);
}

function parseBlock(css: string, selector: string) {
	const start = css.indexOf(`\n${selector} {`);
	if (start === -1) throw new Error(`theme.css has no "${selector}" block.`);
	const body = css.slice(start, css.indexOf('\n}', start));
	const opaque = new Map<string, Rgb>();
	const tints = new Map<string, { color: Rgb; alpha: number }>();
	for (const [, name, l, c, h, alpha] of body.matchAll(
		/--([a-z-]+):\s*oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/g
	)) {
		const color = rgb(Number(l), Number(c), Number(h));
		if (alpha === undefined) opaque.set(name, color);
		else tints.set(name, { color, alpha: Number(alpha) });
	}
	return { opaque, tints };
}

/** The lightest stop of the primary button's gradient: its fill with 5% white, mixed in oklab. */
function parseSheen(css: string, selector: string, name: string): Rgb | undefined {
	const start = css.indexOf(`\n${selector} {`);
	const body = css.slice(start, css.indexOf('\n}', start));
	const match = body.match(
		new RegExp(`--${name}:\\s*oklch\\(([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\)`)
	);
	if (!match) return;
	const [l, c, h] = match.slice(1).map(Number);
	return rgb(l * 0.95 + 0.05, c * 0.95, h);
}

/** The aliases, such as `--danger-ink: var(--tone-red-ink)`, from the block both themes share. */
function parseAliases(css: string) {
	// The selector list may go on past `.dark` (the density scopes share the block).
	const start = css.indexOf('\n:root,\n.dark');
	const body = start === -1 ? '' : css.slice(start, css.indexOf('\n}', start));
	return [...body.matchAll(/--([a-z-]+):\s*var\(--([a-z-]+)\)/g)].map(([, name, target]) => [
		name,
		target
	]);
}

const themePath = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles', 'theme.css');
const css = await readFile(themePath, 'utf8');

let failures = 0;
for (const [mode, selector] of [
	['light', ':root'],
	['dark', '.dark']
] as const) {
	const { opaque, tints } = parseBlock(css, selector);
	for (const name of ['primary', 'danger']) {
		const sheen = parseSheen(css, selector, name);
		if (sheen) opaque.set(`${name}-sheen`, sheen);
	}
	// A token is a list of colours: one for an opaque token, one per ground for a tint.
	const tokens = new Map<string, Rgb[]>([...opaque].map(([name, color]) => [name, [color]]));
	for (const [name, { color, alpha }] of tints) {
		const grounds = GROUNDS.map((ground) => opaque.get(ground)).filter((g) => g !== undefined);
		tokens.set(
			name,
			grounds.map((ground) => blend(color, alpha, ground))
		);
	}
	for (const [name, target] of parseAliases(css)) {
		const value = tokens.get(target);
		if (value !== undefined) tokens.set(name, value);
	}
	console.log(`\n${mode}`);
	for (const { fg, bg, min } of PAIRS) {
		const a = tokens.get(fg);
		const b = tokens.get(bg);
		if (a === undefined || b === undefined) {
			console.log(`  MISSING  ${fg} on ${bg}`);
			failures++;
			continue;
		}
		// The worst of every pairing: a tint is judged on the ground where it reads least.
		const ratio = Math.min(...a.flatMap((x) => b.map((y) => contrast(luminance(x), luminance(y)))));
		const ok = ratio >= min;
		if (!ok) failures++;
		console.log(
			`  ${ok ? 'ok  ' : 'FAIL'}  ${ratio.toFixed(2).padStart(5)}:1  (min ${min})  ${fg} on ${bg}`
		);
	}
}

if (failures > 0) {
	console.error(`\n${failures} pair(s) fail.`);
	process.exit(1);
}
