import { floatingPanel } from '@registry/lib/floating';
import { cn } from '@registry/lib/utils';

/**
 * The panel of a popover, and of a preview card: its surface, its room and its motion. The
 * durations are set as `animation-duration`: a `duration-*` utility also sets the transition's,
 * and the panel then slid each time its position was corrected.
 */
export const popoverPanel = cn(
	'bg-overlay text-body text-ink z-50 flex w-72 flex-col gap-3 rounded-[var(--panel-radius,0.75rem)] p-[var(--overlay-px,0.75rem)] shadow-lg outline-hidden [--panel-max-width:calc(100vw-1rem)]',
	'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
	'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
	'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
	floatingPanel
);
