import type * as Highlight from './highlight';

// Shiki and its grammars are a large chunk. The blocks a page shows at first come coloured from
// its server load, so the browser fetches the highlighter only for code that changes or opens
// later: a demo's code panel, the playground's code as its props change.
let loaded = $state<typeof Highlight | null>(null);
let loading: Promise<void> | undefined;

/** Starts fetching the highlighter, once. Cheap to call again: a hover can warm it up. */
export function loadHighlighter() {
	loading ??= import('./highlight').then((module) => {
		loaded = module;
	});
	return loading;
}

/** The highlighter once it has loaded, else null: until then the code shows as plain text. */
export const highlighter = {
	get current() {
		return loaded;
	}
};
