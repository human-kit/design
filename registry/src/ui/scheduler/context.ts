import { getContext, setContext, type Snippet } from 'svelte';
import type {
	SchedulerClasses,
	SchedulerItem,
	SchedulerPressDetails,
	SchedulerRootProps,
	SchedulerView
} from '@human-kit/ui/scheduler';

const KEY = Symbol('human-kit.scheduler');
const SHELL = Symbol('human-kit.scheduler.shell');

/** What the kit's own parts need from the root, which the primitive keeps to itself. */
export type Shell = {
	view: SchedulerView;
	date: SchedulerRootProps['date'];
	timeZone?: string;
	/** The props of the root, for a neighbour page to draw the same scheduler on other dates. */
	page: Record<string, unknown>;
	event: Snippet<[SchedulerItem]>;
	/** The date a page in flight is heading to, for what is drawn outside it. */
	aimed?: string;
	aim: (date: string | undefined) => void;
	/** Whether the screen is a phone's. Unknown in server HTML. */
	narrow?: boolean;
	/** The event whose detail is open. */
	opened?: unknown;
	press: (event: never, details: SchedulerPressDetails) => void;
	setDate: (date: string) => void;
	setView: (view: SchedulerView) => void;
};

export const setSchedulerClasses = (read: () => SchedulerClasses | undefined) =>
	setContext(KEY, read);
export const getSchedulerClasses = () =>
	getContext<(() => SchedulerClasses | undefined) | undefined>(KEY) ?? (() => undefined);

export const setSchedulerShell = (read: () => Shell) => setContext(SHELL, read);
export const getSchedulerShell = () => getContext<() => Shell>(SHELL);
