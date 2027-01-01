import type Panel from './picker-panel.svelte';

// Once fetched, a panel is drawn in the same pass that asks for it.
let panel = $state.raw<typeof Panel>();
let loading: Promise<void> | undefined;

/** The sheet and the dialog, once they are fetched. */
export const loaded = () => panel;

/** Fetches them, ahead of the press that opens one. */
export function load() {
	loading ??= import('./picker-panel.svelte').then(
		(module) => void (panel = module.default),
		// Tried again at the next opening.
		() => void (loading = undefined)
	);
	return loading;
}
