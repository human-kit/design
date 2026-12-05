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

export async function demosOf(component: string): Promise<Demo[]> {
	const paths = Object.keys(components).filter((path) => path.startsWith(`./demos/${component}/`));
	const demos = await Promise.all(
		paths.map(async (path) => ({
			name: path.slice(path.lastIndexOf('/') + 1, -'.svelte'.length),
			component: await components[path](),
			source: (await sources[path]())
				.replaceAll("'@registry/ui/", "'$lib/components/ui/")
				.replaceAll("'@registry/lib/", "'$lib/")
		}))
	);
	return demos.sort((a, b) => {
		const ia = DEMO_ORDER.indexOf(a.name);
		const ib = DEMO_ORDER.indexOf(b.name);
		return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
	});
}
