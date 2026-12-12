import { getContext, setContext } from 'svelte';
import type { SortableOrientation } from '@human-kit/ui/sortable';

const ORIENTATION = Symbol('human-kit.sortable.orientation');

/** Tells the items of a list its direction: the axis they slide along to make room. */
export function setListOrientation(orientation: () => SortableOrientation) {
	setContext(ORIENTATION, orientation);
}

/** The direction of the list around an item. */
export function useListOrientation(): () => SortableOrientation {
	return getContext<(() => SortableOrientation) | undefined>(ORIENTATION) ?? (() => 'vertical');
}
