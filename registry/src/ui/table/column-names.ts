import { getContext, setContext } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

// A stacked table draws each value after its column's name, which CSS cannot read off the header:
// the header says its names here, and each cell writes its own on itself.

export type ColumnNames = {
	readonly stacked: boolean;
	/** The name of each column, by its id. */
	readonly names: SvelteMap<string, string>;
};

const KEY = Symbol('table-column-names');

export function setColumnNames(stacked: () => boolean) {
	const names = new SvelteMap<string, string>();
	setContext<ColumnNames>(KEY, {
		get stacked() {
			return stacked();
		},
		names
	});
}

export const getColumnNames = () => getContext<ColumnNames | undefined>(KEY);
