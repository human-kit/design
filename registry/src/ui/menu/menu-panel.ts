import { floatingPanel } from '@registry/lib/floating';
import { grow, material, rise } from '@registry/lib/material';
import { cn } from '@registry/lib/utils';

/** The panel of a menu, and of a menu in a menubar: its surface, its size and its motion. */
export const menuPanel = cn(
	'text-body text-ink z-50 flex min-w-48 flex-col gap-0.5 overflow-hidden rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg outline-hidden [--panel-max-width:20rem]',
	material,
	grow,
	rise,
	floatingPanel
);
