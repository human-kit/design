import { floatingPanel } from '@registry/lib/floating';
import { material } from '@registry/lib/material';
import { overlayMotion } from '@registry/lib/overlay-motion';
import { cn } from '@registry/lib/utils';

/**
 * The panel of a menu, and of a menu in a menubar: its surface, its size and its motion. It comes
 * and goes as the panel of a select does, from the edge that faces the trigger.
 */
export const menuPanel = cn(
	'text-body text-ink z-50 flex min-w-48 flex-col gap-0.5 overflow-hidden rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg outline-hidden [--panel-max-width:20rem]',
	material,
	overlayMotion.menu,
	'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
	floatingPanel
);
