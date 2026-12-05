import type { ComponentDoc } from './types';

// Lazy, like the demos and the playgrounds: a page loads the content of its own component only.
const modules = import.meta.glob<ComponentDoc>(['./*.ts', '!./index.ts', '!./types.ts'], {
	import: 'doc'
});

/** The written part of a component's page: usage, examples, guidelines, accessibility, API. */
export async function docOf(component: string): Promise<ComponentDoc> {
	return (await modules[`./${component}.ts`]?.()) ?? {};
}
