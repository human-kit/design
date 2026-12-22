import { getContext, setContext } from 'svelte';
import type { GanttClasses } from '@human-kit/ui/gantt';

const KEY = Symbol('human-kit.gantt');

type GanttContext = {
	/** The classes of the consumer. */
	readonly classes: GanttClasses | undefined;
	/** A row is inside another, so the names leave room for the toggle. */
	readonly grouped: boolean;
};

export const setGanttKit = (context: GanttContext) => setContext(KEY, context);
export const getGanttKit = () => getContext<GanttContext | undefined>(KEY);
