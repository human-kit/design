/**
 * The theme flags of the docs: the three switches of the kit's theme, each off, always on, or on
 * one density only. They live as attributes on <html>, set before the first paint by app.html
 * from the same storage key, so a page never shows the default shape first.
 */
export const themeFlags = [
	{ name: 'shape', label: 'Shape', value: 'pill', on: 'Pill' },
	{ name: 'corners', label: 'Corners', value: 'squircle', on: 'Squircle' },
	{ name: 'material', label: 'Material', value: 'glass', on: 'Glass' }
] as const;

/** The looks of the glass, set on `data-glass`. `material` is the default and needs no attribute. */
export const glassLooks = [
	{ value: 'material', label: 'Material' },
	{ value: 'liquid', label: 'Liquid' },
	{ value: 'frosted', label: 'Frosted' }
] as const;

export type GlassLook = (typeof glassLooks)[number]['value'];
export type ThemeFlag = (typeof themeFlags)[number];
export type FlagScope = 'off' | 'always' | 'touch' | 'desktop';

export const scopes: { value: FlagScope; label: string }[] = [
	{ value: 'off', label: 'Off' },
	{ value: 'always', label: 'Always' },
	{ value: 'touch', label: 'Touch' },
	{ value: 'desktop', label: 'Desktop' }
];

/** The storage key, also read by the script in app.html. */
export const STORAGE_KEY = 'theme-flags';

/** The attribute's value for a scope: `pill`, `touch:pill`, `desktop:pill`, or none. */
export function attributeValue(flag: ThemeFlag, scope: FlagScope) {
	if (scope === 'off') return null;
	return scope === 'always' ? flag.value : `${scope}:${flag.value}`;
}

/** The scope a flag is set to on <html>. */
export function readScope(flag: ThemeFlag): FlagScope {
	const value = document.documentElement.getAttribute(`data-${flag.name}`);
	if (value === flag.value) return 'always';
	if (value === `touch:${flag.value}`) return 'touch';
	if (value === `desktop:${flag.value}`) return 'desktop';
	return 'off';
}

/** The look of the glass set on <html>. */
export function readLook(): GlassLook {
	const value = document.documentElement.getAttribute('data-glass');
	return value === 'liquid' || value === 'frosted' ? value : 'material';
}

/** Sets the look of the glass on <html> and keeps it for the next visit. */
export function writeLook(look: GlassLook) {
	const html = document.documentElement;
	if (look === 'material') html.removeAttribute('data-glass');
	else html.setAttribute('data-glass', look);
	store();
}

/** Sets a flag on <html> and keeps it for the next visit. */
export function writeScope(flag: ThemeFlag, scope: FlagScope) {
	const value = attributeValue(flag, scope);
	const html = document.documentElement;
	if (value) html.setAttribute(`data-${flag.name}`, value);
	else html.removeAttribute(`data-${flag.name}`);
	store();
}

function store() {
	const html = document.documentElement;
	try {
		const stored = Object.fromEntries(
			[...themeFlags.map((each) => each.name), 'glass'].flatMap((name) => {
				const set = html.getAttribute(`data-${name}`);
				return set ? [[name, set]] : [];
			})
		);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
	} catch {
		// The storage can be blocked. The flags then last for this page only.
	}
}
