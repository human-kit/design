import Root from './picker-panel-lazy.svelte';
import { load } from './picker-panel-load.svelte';

export { Root };

/**
 * Fetches the panels for a picker that will open one, before it is pressed: a finger should not
 * wait for them. `form` is what its next opening takes.
 */
export function preload(form: 'popover' | 'sheet' | 'dialog') {
	if (form !== 'popover') void load();
}

/** Closes a date or a time picker as a press outside its popover does. */
export function closeFromOutside(onOpenChange: (open: boolean, details: never) => void) {
	// The root makes the whole details, `cancel` with them, from the reason alone.
	onOpenChange(false, { reason: 'outside-press' } as never);
}

/** The name of the field a picker's parts sit in, which a `Field` writes on them. */
export function labelledByOf(field?: HTMLElement | null) {
	const named = field?.hasAttribute('aria-labelledby')
		? field
		: field?.querySelector('[role="group"][aria-labelledby]');
	return named?.getAttribute('aria-labelledby');
}

/** The name a field goes by, for the panel that opens from it. Read it in the browser, as it opens. */
export function fieldName(label?: string | null, labelledBy?: string | null) {
	if (typeof document === 'undefined') return '';
	const labelled = (labelledBy ?? '')
		.split(/\s+/)
		.map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
		.filter(Boolean)
		.join(' ');
	return labelled || label || '';
}

/**
 * A calendar inside a panel. A finger gets days of 44px, as far as the screen is wide, and the
 * grid keeps the height of six weeks, so the panel does not move from one month to the next.
 */
export const panelCalendar = {
	frame:
		'flex min-h-0 flex-col items-center overflow-y-auto px-[calc(var(--panel-pad,0.25rem)+2px)] pb-[calc(var(--panel-pad,0.25rem)+2px)] touch:[--day-size:min(2.75rem,calc((100vw-3.75rem)/7))]',
	grid: 'items-start min-h-[calc(var(--caption-leading,1rem)+0.5rem+6*min(var(--day-size,1.75rem),(100vw-44px)/7)+16px)]',
	// A popover under a finger keeps that room too, month by month: one over its field moved as a
	// swipe turned to a month with a week more, and the days with it.
	popover:
		'touch:items-start touch:**:data-calendar-month:min-h-[calc(var(--caption-leading,1rem)+0.5rem+6*min(var(--day-size,1.75rem),(100vw-44px)/7)+16px)]'
};
