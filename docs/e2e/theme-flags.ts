import type { Page } from '@playwright/test';

/**
 * The theme flags the guards run under, beside the default. Each is a set of attributes for
 * <html>. The flags are CSS alone, thus a guard sets them on a page already loaded and measures
 * again: no reload, and nothing a component did on mount can differ from one set to the next.
 *
 * Glass draws no corner and moves no box, thus it is cheap to measure: each flag alone, then
 * the three together, the set every combination ends in. The scoped sets hold the flags on one density only: at the other
 * they have to measure as the default.
 */
export const flagSets = {
	default: {},
	pill: { 'data-shape': 'pill' },
	squircle: { 'data-corners': 'squircle' },
	glass: { 'data-material': 'glass' },
	all: { 'data-shape': 'pill', 'data-corners': 'squircle', 'data-material': 'glass' },
	'all on touch': {
		'data-shape': 'touch:pill',
		'data-corners': 'touch:squircle',
		'data-material': 'touch:glass'
	},
	'all on desktop': {
		'data-shape': 'desktop:pill',
		'data-corners': 'desktop:squircle',
		'data-material': 'desktop:glass'
	}
} as const satisfies Record<string, Record<string, string>>;

export type FlagSet = keyof typeof flagSets;

const flagAttributes = ['data-shape', 'data-corners', 'data-material', 'data-backdrop'];

/** Puts one set of flags on <html>, taking any other off, and waits for the style to settle. */
export async function applyFlags(page: Page, set: FlagSet) {
	await page.evaluate(
		async ({ attributes, names }) => {
			const html = document.documentElement;
			for (const name of names) html.removeAttribute(name);
			for (const [name, value] of Object.entries(attributes)) html.setAttribute(name, value);
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		},
		{ attributes: flagSets[set] as Record<string, string>, names: flagAttributes }
	);
}
