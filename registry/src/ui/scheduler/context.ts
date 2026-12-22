import { getContext, setContext } from 'svelte';
import type { SchedulerClasses, SchedulerRootProps, SchedulerView } from '@human-kit/ui/scheduler';

const KEY = Symbol('human-kit.scheduler');
const DATES = Symbol('human-kit.scheduler.dates');

type Dates = { view: SchedulerView; date: SchedulerRootProps['date']; timeZone?: string };

export const setSchedulerClasses = (read: () => SchedulerClasses | undefined) =>
	setContext(KEY, read);
export const getSchedulerClasses = () =>
	getContext<(() => SchedulerClasses | undefined) | undefined>(KEY) ?? (() => undefined);

// The primitive's heading writes its own text, so the short one of the kit needs the dates.
export const setSchedulerDates = (read: () => Dates) => setContext(DATES, read);
export const getSchedulerDates = () => getContext<() => Dates>(DATES);
