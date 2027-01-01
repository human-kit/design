import { expect, test, type Page } from '@playwright/test';

// An app changes the theme's colours with a plain `:root` (and `.dark`) rule after the import.
// Its values have to hold under any pointer, in both themes and in every density, while an app
// that changes nothing keeps the kit's own greys and primary, which differ on touch in light.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

const TOKENS = [
	'ink',
	'ink-muted',
	'ink-subtle',
	'primary',
	'primary-hover',
	'primary-edge',
	'primary-ink',
	'ring',
	'selected',
	'danger-ink'
] as const;

type Token = (typeof TOKENS)[number];

/** A section with a look of its own. */
const BRAND =
	'.brand { --primary: oklch(0.55 0.15 60); --primary-ink: oklch(0.45 0.15 60); --primary-soft: oklch(0.95 0.04 60); }';
type Density = 'compact' | 'touch';
type Colors = Record<Token, string>;

const colors = (
	ink: string,
	muted: string,
	subtle: string,
	primary: string,
	hover: string,
	edge: string,
	primaryInk: string,
	soft: string,
	dangerInk: string
): Colors => ({
	ink,
	'ink-muted': muted,
	'ink-subtle': subtle,
	primary,
	'primary-hover': hover,
	'primary-edge': edge,
	'primary-ink': primaryInk,
	ring: primaryInk,
	selected: soft,
	'danger-ink': dangerInk
});

const kit: Record<'light' | 'dark', Record<Density, Colors>> = {
	light: {
		compact: colors(
			'oklch(0.205 0 0)',
			'oklch(0.49 0 0)',
			'oklch(0.54 0 0)',
			'oklch(0.55 0.2 277)',
			'oklch(0.5 0.2 277)',
			'oklch(0.45 0.2 277)',
			'oklch(0.5 0.2 277)',
			'oklch(0.97 0.025 277)',
			'oklch(0.5 0.2 22)'
		),
		touch: colors(
			'oklch(0.2 0 0)',
			'oklch(0.47 0 0)',
			'oklch(0.54 0 0)',
			'oklch(0.52 0.18 277)',
			'oklch(0.47 0.18 277)',
			'oklch(0.42 0.18 277)',
			'oklch(0.47 0.18 277)',
			'oklch(0.97 0.025 277)',
			'oklch(0.5 0.2 22)'
		)
	},
	// The dark theme is the same in both densities.
	dark: (() => {
		const dark = colors(
			'oklch(0.97 0 0)',
			'oklch(0.72 0 0)',
			'oklch(0.62 0 0)',
			'oklch(0.5 0.15 277)',
			'oklch(0.55 0.15 277)',
			'oklch(0.42 0.13 277)',
			'oklch(0.8 0.12 277)',
			'oklch(0.27 0.045 277)',
			'oklch(0.8 0.12 22)'
		);
		return { compact: dark, touch: dark };
	})()
};

// An app's own accent and greys, unlike any of the kit's.
const app = {
	light: colors(
		'oklch(0.25 0.03 150)',
		'oklch(0.45 0.03 150)',
		'oklch(0.6 0.03 150)',
		'oklch(0.55 0.15 150)',
		'oklch(0.5 0.15 150)',
		'oklch(0.45 0.15 150)',
		'oklch(0.44 0.15 150)',
		'oklch(0.96 0.03 150)',
		'oklch(0.45 0.16 30)'
	),
	dark: colors(
		'oklch(0.95 0.02 60)',
		'oklch(0.75 0.02 60)',
		'oklch(0.58 0.02 60)',
		'oklch(0.6 0.13 60)',
		'oklch(0.65 0.13 60)',
		'oklch(0.5 0.12 60)',
		'oklch(0.82 0.1 60)',
		'oklch(0.3 0.04 60)',
		'oklch(0.8 0.11 30)'
	)
};

const declarations = (values: Colors, names: readonly Token[]) =>
	names.map((name) => `--${name}: ${values[name]};`).join(' ');

/** As an app writes it after the theme's import: unlayered, one rule per theme. */
const sheet = (names: readonly Token[]) =>
	`:root { ${declarations(app.light, names)} } .dark { ${declarations(app.dark, names)} }`;

// Each element's chain of forced densities, from <body> down.
const NESTS: Density[][] = [
	[],
	['compact'],
	['touch'],
	['touch', 'compact'],
	['compact', 'touch'],
	['touch', 'compact', 'touch']
];

// The stylesheet alone decides these: no script, thus nothing to wait for past the server's HTML.
test.use({ javaScriptEnabled: false });

const load = (page: Page) => page.goto('/lab/touch');

/** Not `addStyleTag`, which waits for a load event that never reaches it with scripts off. */
const addStyle = (page: Page, css: string) =>
	page.evaluate((css) => {
		document.head.appendChild(document.createElement('style')).textContent = css;
	}, css);

/** The tokens read in each nest, and the density each one is in. */
async function read(page: Page, dark: boolean, root: Density | undefined) {
	return page.evaluate(
		({ dark, root, nests, tokens }) => {
			const html = document.documentElement;
			html.classList.toggle('dark', dark);
			if (root) html.dataset.density = root;
			else delete html.dataset.density;
			const own = root ?? (matchMedia('(pointer: coarse)').matches ? 'touch' : 'compact');

			return nests.map((nest) => {
				let leaf: HTMLElement = document.body;
				for (const density of nest) {
					const child = document.createElement('div');
					child.dataset.density = density;
					leaf = leaf.appendChild(child);
				}
				const at = nest.length === 0 ? html : leaf;
				// Read as a colour, not as the token's text, which a build rewrites (`50%` for `0.5`).
				const values = Object.fromEntries(
					tokens.map((token) => {
						at.style.color = `var(--${token})`;
						return [token, getComputedStyle(at).color];
					})
				);
				at.style.color = '';
				return {
					where: ['html', ...nest].join(' > '),
					density: nest.at(-1) ?? own,
					values
				};
			});
		},
		{ dark, root, nests: NESTS, tokens: TOKENS }
	);
}

/** Checks every theme, root density and nest against what `expected` says for it. */
async function check(page: Page, expected: (theme: 'light' | 'dark', density: Density) => Colors) {
	for (const theme of ['light', 'dark'] as const) {
		for (const root of [undefined, 'compact', 'touch'] as const) {
			for (const { where, density, values } of await read(page, theme === 'dark', root)) {
				expect(values, `${theme}, html density ${root ?? 'unset'}, ${where}`).toEqual(
					expected(theme, density)
				);
			}
		}
	}
}

// A section with a look of its own, as a brand's corner of an app: its selection and its focus
// ring follow its primary, whether the density is forced on the same element, inside or outside.
for (const [name, use] of [
	['under a mouse', {}],
	['on a touch device', phone]
] as const) {
	test.describe(name, () => {
		test.use(use);

		test('a section with its own primary draws its selection and focus ring with it', async ({
			page
		}) => {
			await load(page);
			await addStyle(page, BRAND);

			const wrong = await page.evaluate(
				({ chains }) => {
					const color = (at: HTMLElement, token: string) => {
						at.style.color = `var(--${token})`;
						return getComputedStyle(at).color;
					};
					return chains.flatMap((chain) => {
						let leaf: HTMLElement = document.body;
						let brand: HTMLElement | null = null;
						for (const step of chain) {
							const child = leaf.appendChild(document.createElement('div'));
							for (const part of step.split(' ')) {
								if (part === 'brand') {
									child.className = 'brand';
									brand = child;
								} else child.dataset.density = part;
							}
							leaf = child;
						}
						return [
							['ring', 'primary-ink'],
							['selected', 'primary-soft']
						].flatMap(([token, source]) => {
							const [got, want] = [color(leaf, token), color(brand!, source)];
							return got === want ? [] : [`${chain.join(' > ')}: --${token} is ${got}`];
						});
					});
				},
				{
					chains: (['compact', 'touch'] as const).flatMap((density) => {
						const other = density === 'touch' ? 'compact' : 'touch';
						return [
							[`brand ${density}`],
							['brand', density],
							[density, 'brand', other],
							['brand', density, other]
						];
					})
				}
			);
			expect(wrong).toEqual([]);
		});

		test('a ring and a selection that a project set hold in every section', async ({ page }) => {
			await load(page);
			await addStyle(page, `${sheet(['ring', 'selected'])} ${BRAND}`);
			const got = await page.evaluate(() => {
				const brand = document.body.appendChild(document.createElement('div'));
				brand.className = 'brand';
				const leaf = brand.appendChild(document.createElement('div'));
				leaf.dataset.density = 'touch';
				return ['ring', 'selected'].map((token) => {
					leaf.style.color = `var(--${token})`;
					return getComputedStyle(leaf).color;
				});
			});
			expect(got).toEqual([app.light.ring, app.light.selected]);
		});

		test('a ring and a selection set from a layer on the element with a density hold', async ({
			page
		}) => {
			await load(page);
			// As a utility class of a project writes them.
			const names = ['ring', 'selected'] as const;
			await addStyle(page, `@layer utilities { .picked { ${declarations(app.light, names)} } }`);
			const got = await page.evaluate((names) => {
				return ['compact', 'touch'].map((density) => {
					const own = document.body.appendChild(document.createElement('div'));
					own.className = 'picked';
					own.dataset.density = density;
					return names.map((token) => {
						own.style.color = `var(--${token})`;
						return getComputedStyle(own).color;
					});
				});
			}, names);
			const want = [app.light.ring, app.light.selected];
			expect(got).toEqual([want, want]);
		});
	});
}

for (const [name, use] of [
	['under a mouse', {}],
	['on a touch device', phone]
] as const) {
	test.describe(name, () => {
		test.use(use);

		test("an app that changes nothing keeps the kit's colours", async ({ page }) => {
			await load(page);
			await check(page, (theme, density) => kit[theme][density]);
		});

		test("an app's colours in :root and .dark hold in every density", async ({ page }) => {
			await load(page);
			await addStyle(page, sheet(TOKENS));
			await check(page, (theme) => app[theme]);
		});

		test('an app that changes one token keeps the rest as the kit draws them', async ({ page }) => {
			await load(page);
			await addStyle(page, sheet(['primary']));
			await check(page, (theme, density) => ({
				...kit[theme][density],
				primary: app[theme].primary
			}));
		});
	});
}
