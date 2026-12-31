import { floatingPanel } from '@registry/lib/floating';
import { overlayMotion } from '@registry/lib/overlay-motion';
import { cn } from '@registry/lib/utils';

/** The panel of a popover: its surface, its room and its motion. */
export const popoverPanel = cn(
	'bg-overlay glass text-body text-ink z-50 flex w-72 flex-col gap-3 rounded-[var(--panel-radius,0.75rem)] p-[var(--overlay-px,0.75rem)] shadow-lg outline-hidden [--panel-max-width:calc(100vw-1rem)]',
	overlayMotion.panel,
	'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
	floatingPanel
);
