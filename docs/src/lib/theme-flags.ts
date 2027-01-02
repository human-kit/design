/**
 * The theme flags of the docs: the four switches of the kit's theme, each off, always on, or on
 * one density only. They live as attributes on <html>, set before the first paint by app.html
 * from the same storage key, so a page never shows the default shape first.
 */
export const themeFlags = [
	{ name: 'shape', label: 'Shape', value: 'pill', on: 'Pill' },
	{ name: 'corners', label: 'Corners', value: 'squircle', on: 'Squircle' },
	{ name: 'material', label: 'Material', value: 'glass', on: 'Glass' },
	{ name: 'backdrop', label: 'Backdrop', value: 'blur', on: 'Blur' }
] as const;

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

/** Sets a flag on <html> and keeps it for the next visit. */
export function writeScope(flag: ThemeFlag, scope: FlagScope) {
	const value = attributeValue(flag, scope);
	const html = document.documentElement;
	if (value) html.setAttribute(`data-${flag.name}`, value);
	else html.removeAttribute(`data-${flag.name}`);
	try {
		const stored = Object.fromEntries(
			themeFlags.flatMap((each) => {
				const set = html.getAttribute(`data-${each.name}`);
				return set ? [[each.name, set]] : [];
			})
		);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
	} catch {
		// The storage can be blocked. The flags then last for this page only.
	}
}
