/** The hues the landing page repaints its primary with. */
export const HUES = [
	{ name: 'Indigo', hue: 277 },
	{ name: 'Blue', hue: 250 },
	{ name: 'Teal', hue: 190 },
	{ name: 'Green', hue: 150 },
	{ name: 'Orange', hue: 50 },
	{ name: 'Red', hue: 25 },
	{ name: 'Pink', hue: 350 }
];

/** The token the landing page shows for a hue. Its server load colours one block per hue. */
export const primaryToken = (hue: number) => `:root {
	--primary: oklch(0.55 0.2 ${hue});
}`;
