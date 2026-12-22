import { getContext, setContext } from 'svelte';
import type { GanttClasses } from '@human-kit/ui/gantt';

const KEY = Symbol('human-kit.gantt');

export const setGanttClasses = (read: () => GanttClasses | undefined) => setContext(KEY, read);
export const getGanttClasses = () =>
	getContext<(() => GanttClasses | undefined) | undefined>(KEY) ?? (() => undefined);
