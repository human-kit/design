/**
 * What the two views of time share, the Scheduler and the Gantt: the card around them, the row
 * of controls, the type, the box an event or a task sits in while it is dragged, and the mark of
 * the current time.
 */
export const timeline = {
	caption: 'text-[length:var(--caption-size,0.6875rem)]/[var(--caption-leading,1rem)]',
	small: 'text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)]',
	radius: 'rounded-[var(--control-radius-sm,0.375rem)]',
	card: 'overflow-clip rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm',
	// The controls sit in the card's corner, thus theirs goes round inside it.
	toolbar:
		'flex flex-wrap items-center gap-1 border-b border-line p-[calc(var(--panel-pad,0.25rem)+2px)] [--control-radius:calc(var(--panel-radius,0.75rem)-(var(--panel-pad,0.25rem)+2px)*var(--corner-scale,1))]',
	heading:
		'me-auto min-w-0 truncate ps-2 text-[length:var(--row-text,0.8125rem)]/[var(--row-leading,1.25rem)] font-medium first-letter:uppercase',
	drag: [
		'transition-[filter,opacity] duration-150 hover:brightness-97 motion-reduce:transition-none dark:hover:brightness-115',
		'data-dragging:opacity-40 data-preview:opacity-90 data-preview:shadow-md',
		'data-dropped:animate-in data-dropped:duration-200 data-dropped:ease-(--ease-out-strong) data-dropped:zoom-in-97 motion-reduce:data-dropped:animate-none',
		'data-invalid:bg-danger-soft! data-invalid:text-danger-ink!'
	].join(' '),
	now: 'z-1 bg-primary',
	nowLabel:
		'z-1 rounded-full bg-primary px-1 text-center text-[length:var(--caption-size,0.6875rem)]/[var(--caption-leading,1rem)] font-medium whitespace-nowrap text-on-primary tabular-nums'
};
