import { getContext, setContext } from 'svelte';
import type { SchedulerClasses } from '@human-kit/ui/scheduler';

const KEY = Symbol('human-kit.scheduler');

export const setSchedulerClasses = (read: () => SchedulerClasses | undefined) =>
	setContext(KEY, read);
export const getSchedulerClasses = () =>
	getContext<(() => SchedulerClasses | undefined) | undefined>(KEY) ?? (() => undefined);
