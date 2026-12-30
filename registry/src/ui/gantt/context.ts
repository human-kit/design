import { getContext, setContext } from 'svelte';
import type { GanttClasses } from '@human-kit/ui/gantt';

const KEY = Symbol('human-kit.gantt');

type GanttContext = {
	/** The classes of the consumer. */
	readonly classes: GanttClasses | undefined;
	/** A row is inside another, so the names leave room for the toggle. */
	readonly grouped: boolean;
	/** One scale in or out, as the zoom buttons go. */
	zoom(direction: 1 | -1): void;
};

export const setGanttKit = (context: GanttContext) => setContext(KEY, context);
export const getGanttKit = () => getContext<GanttContext | undefined>(KEY);
