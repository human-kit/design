export const kinds = [
	{ id: 'material', name: 'Material', line: 'The default: wide blur, vivid colour.' },
	{ id: 'liquid', name: 'Liquid', line: 'Thin glass with light caught on its edge.' },
	{ id: 'frosted', name: 'Frosted', line: 'Milky and calm. Colour and words melt away.' },
	{ id: 'old', name: 'Old', line: 'The glass the kit had before, as a reference.' }
] as const;

export type Kind = (typeof kinds)[number]['id'];
