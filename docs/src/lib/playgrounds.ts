import type { Component } from 'svelte';

export type Playground = { default: Component; covers: string[] };

// Lazy: a page loads the playground of its own component, in its load, and a hover on a link
// preloads the next one. Eager, every component page carried all fifty of them.
const modules = import.meta.glob<Playground>('./playgrounds/*.svelte');

/** The playground of a component, if it has one: its panel sets the props of a live preview. */
export async function playgroundOf(component: string): Promise<Playground | undefined> {
	return modules[`./playgrounds/${component}.svelte`]?.();
}
