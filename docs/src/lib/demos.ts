import type { Component } from 'svelte';

type Demo = { name: string; component: Component; source: string };

// Lazy: a page loads the demos of its own component, not the hundred of the whole site. Eager,
// every page of the dev server waited on all of them.
const components = import.meta.glob<Component>('./demos/*/*.svelte', { import: 'default' });
const sources = import.meta.glob<string>('./demos/*/*.svelte', {
	query: '?raw',
	import: 'default'
});

/** The demos of a component, in the order of the file names in `DEMO_ORDER`, then the rest. */
const DEMO_ORDER = [
	'basic',
	'ways',
	'multiple',
	'variants',
	'intent',
	'tones',
	'sizes',
	'horizontal',
	'shortcut',
	'groups',
	'submenu',
	'icon',
	'indeterminate',
	'invalid',
	'disabled',
	'pending',
	'placeholder',
	'field',
	'form'
];

export function demoNamesOf(component: string): string[] {
	return Object.keys(components)
		.filter((path) => path.startsWith(`./demos/${component}/`))
		.map((path) => path.slice(path.lastIndexOf('/') + 1, -'.svelte'.length))
		.sort((a, b) => {
			const ia = DEMO_ORDER.indexOf(a);
			const ib = DEMO_ORDER.indexOf(b);
			return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
		});
}

export async function demosOf(component: string): Promise<Demo[]> {
	const names = demoNamesOf(component);
	return Promise.all(
		names.map(async (name) => {
			const path = `./demos/${component}/${name}.svelte`;
			return {
				name,
				component: await components[path](),
				source: (await sources[path]())
					.replaceAll("'@registry/ui/", "'$lib/components/ui/")
					.replaceAll("'@registry/lib/", "'$lib/")
			};
		})
	);
}
